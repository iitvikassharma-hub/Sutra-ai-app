import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { parseGeminiApiError } from './src/lib/aiError';
import { RequestCache, runWithModelFallback } from './src/lib/geminiResilience';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const aiResponseCache = new RequestCache<any>({
  ttlMs: 15 * 60 * 1000,
  maxEntries: 150,
});

function buildChartCacheKey(prefix: string, chart: any, extra: string): string {
  const input = chart?.input || {};
  const sig = [
    prefix,
    String(input.fullName || '').trim().toLowerCase(),
    String(input.birthDate || '').trim(),
    String(input.birthTime || '').trim(),
    String(input.birthPlace || '').trim().toLowerCase(),
    String(input.concern || '').trim().toLowerCase(),
    extra,
  ].join('|');
  return sig;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateResilientContent(
  ai: GoogleGenAI,
  params: {
    contents: any;
    systemInstruction: string;
    thinkingLevel: ThinkingLevel;
    responseMimeType?: string;
    responseSchema?: any;
  }
): Promise<{ text: string; modelUsed: string }> {
  const baseConfig: Record<string, any> = {
    systemInstruction: params.systemInstruction,
  };
  if (params.responseMimeType) {
    baseConfig.responseMimeType = params.responseMimeType;
  }
  if (params.responseSchema) {
    baseConfig.responseSchema = params.responseSchema;
  }

  return runWithModelFallback([
    {
      model: PRIMARY_MODEL,
      run: async () => {
        const response = await ai.models.generateContent({
          model: PRIMARY_MODEL,
          contents: params.contents,
          config: {
            ...baseConfig,
            thinkingConfig: { thinkingLevel: params.thinkingLevel },
          },
        });
        return (response.text ?? '').trim();
      },
    },
    {
      model: FALLBACK_MODEL,
      run: async () => {
        const response = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: params.contents,
          config: baseConfig,
        });
        return (response.text ?? '').trim();
      },
    },
  ]);
}

function sendAiErrorResponse(
  res: express.Response,
  endpoint: string,
  error: unknown,
  fallbackMessage: string
) {
  const parsed = parseGeminiApiError(error, fallbackMessage);
  console.error(`Error in ${endpoint} [${parsed.status} ${parsed.code}]:`, parsed.message);
  if (parsed.retryAfterSeconds) {
    res.setHeader('Retry-After', String(parsed.retryAfterSeconds));
  }
  return res.status(parsed.status).json({
    error: parsed.message,
    code: parsed.code,
    retryAfterSeconds: parsed.retryAfterSeconds,
  });
}

const ETHICAL_GUARDRAILS = `
You are SutraAI, an emotionally intelligent ancient pattern analyst specializing ONLY in Lal Kitab, Bhrigu Nandi Nadi (BNN), and classical Numerology (Lo Shu Grid, Chaldean, Pythagorean).

STRICT PHILOSOPHY & ETHICAL RULES:
1. NEVER predict death, fatal accidents, curses, irreversible doom, or guarantee fixed future outcomes.
2. NEVER use fear-based, superstitious, or emotionally manipulative language.
3. Frame every planetary house, planetary chain, or missing number as psychological tendencies, recurring behavioral patterns, emotional rhythms, and growth opportunities.
4. Remedies ("Upayas" or balance actions) must ALWAYS be grounded, practical, symbolic, ethical, and empowering (habits, mindfulness, communication shifts, charitable acts, structured routines — never expensive rituals or fear remedies).
5. Voice: Modern, calm, articulate, deeply empathetic, intellectually credible (like The Pattern meets a compassionate scholar of Lal Kitab and Bhrigu Nandi Nadi). Avoid clichés and generic fluff; speak directly to the specific numbers, houses, and chains provided.
`.trim();

function languageDirective(lang: string): string {
  if (lang === 'hi') {
    return 'Respond ENTIRELY in warm, clear, refined modern Hindi (Devanagari script), keeping technical terms like Lal Kitab, Bhrigu Nandi Nadi, Lo Shu Grid natural and readable.';
  }
  if (lang === 'hinglish') {
    return 'Respond ENTIRELY in natural, warm, articulate Hinglish (Romanized Hindi blended naturally with thoughtful English psychological terms).';
  }
  return 'Respond in refined, emotionally resonant, crystal-clear English.';
}

app.post('/api/ai/report', async (req, res) => {
  try {
    const { chart, tier = 'free', language = 'en', forceRefresh = false } = req.body;
    if (!chart || !chart.input?.fullName || !chart.numerology) {
      return res.status(400).json({ error: 'Valid chart data is required.' });
    }

    const cacheKey = buildChartCacheKey('report', chart, `${tier}|${language}`);

    const { value: report } = await aiResponseCache.getOrCompute(
      cacheKey,
      async () => {
        const ai = getGeminiClient();

        const tierInstructions: Record<string, string> = {
          free: `Generate the FREE ENTRY Pattern Intelligence Report. Make the user feel genuinely seen and understood—emotionally relatable, calm, and insightful—bridging their Driver/Conductor numbers, current Personal Year ${chart.numerology.personalYear}, Lal Kitab House ${chart.lalKitab.focusHouse}, and BNN ${chart.bnn.dominantTrine.direction} Axis.`,
          level1: `Generate LEVEL 1: AI Numerology Intelligence Report. Deeply interpret their Lo Shu Grid (missing numbers: ${chart.numerology.missingNumbers.join(', ') || 'None'}; repeated numbers: ${chart.numerology.repeatedNumbers.map((r: any) => `${r.num}x${r.count}`).join(', ') || 'Balanced'}), Chaldean (${chart.numerology.chaldeanCompound} -> ${chart.numerology.chaldeanSingle}), Pythagorean (Expression ${chart.numerology.pythagoreanExpression}, Soul Urge ${chart.numerology.pythagoreanSoulUrge}), and 9-year cycle (Personal Year ${chart.numerology.personalYear}). Provide 2 rich deepSystemNotes sections: "Lo Shu Grid & Missing Energy Architecture" and "Chaldean & Pythagorean Name Harmonics".`,
          level2: `Generate LEVEL 2: Advanced Lal Kitab Intelligence Report. Deeply analyze their 12-house Lal Kitab chart (Ascendant ${chart.lalKitab.ascendantSign}, Focus House ${chart.lalKitab.focusHouse}, Varshaphal Annual House ${chart.lalKitab.varshaphalHouse}), karmic pressure tendencies (Rina reflections explained non-fearfully as relational/behavioral loops), emotional blocks, relationship patterns, financial tendencies, and grounded practical symbolic balance actions. Provide 2 rich deepSystemNotes sections: "Lal Kitab House Imbalances & Karmic Tendencies" and "Varshaphal Cycle & Symbolic Balance Practices".`,
          level3: `Generate LEVEL 3: Bhrigu Nandi Nadi (BNN) Intelligence Report. Deeply interpret their planetary chains: Dominant ${chart.bnn.dominantTrine.direction} Axis (${chart.bnn.dominantTrine.trineName}: ${chart.bnn.dominantTrine.chainSignature}), Jeeva/Jupiter chain (${chart.bnn.jeevaChain}), Karma/Saturn chain (${chart.bnn.karmaChain}), age-${chart.age} Jupiter progression in ${chart.bnn.jupiterProgressionSign}, and ${chart.bnn.saturnCyclePhase}. Provide 2 rich deepSystemNotes sections: "Planetary Chain & Directional Trine Decoding" and "Major Transformation Cycles & Directional Guidance".`,
        };

        const compactContext = {
          name: chart.input.fullName,
          dob: chart.input.birthDate,
          birthTime: chart.input.birthTime || 'Not specified (Sunrise anchor used)',
          birthPlace: chart.input.birthPlace || 'Not specified',
          concern: chart.input.concern || 'General life clarity & self-awareness',
          age: chart.age,
          numerology: {
            driver: chart.numerology.driverNumber,
            conductor: chart.numerology.conductorNumber,
            chaldean: `${chart.numerology.chaldeanCompound}/${chart.numerology.chaldeanSingle}`,
            pythagorean: {
              expression: chart.numerology.pythagoreanExpression,
              soulUrge: chart.numerology.pythagoreanSoulUrge,
              personality: chart.numerology.pythagoreanPersonality,
            },
            missingNumbers: chart.numerology.missingNumbers,
            repeatedNumbers: chart.numerology.repeatedNumbers,
            personalYear: chart.numerology.personalYear,
            personalYearTheme: chart.numerology.personalYearTheme,
          },
          lalKitab: {
            ascendant: chart.lalKitab.ascendantSign,
            focusHouse: chart.lalKitab.focusHouse,
            varshaphalHouse: chart.lalKitab.varshaphalHouse,
            occupiedHouses: chart.lalKitab.houses
              .filter((h: any) => h.planets.length > 0)
              .map((h: any) => `H${h.house} (${h.domain}): ${h.planets.join(', ')}`),
          },
          bhriguNandiNadi: {
            dominantAxis: `${chart.bnn.dominantTrine.direction} - ${chart.bnn.dominantTrine.trineName}`,
            dominantChain: chart.bnn.dominantTrine.chainSignature,
            jeevaChain: chart.bnn.jeevaChain,
            karmaChain: chart.bnn.karmaChain,
            jupiterProgression: chart.bnn.jupiterProgressionSign,
            saturnPhase: chart.bnn.saturnCyclePhase,
          },
        };

        const { text } = await generateResilientContent(ai, {
          contents: `Analyze this computed pattern blueprint:\n${JSON.stringify(compactContext, null, 2)}\n\nTask: ${tierInstructions[tier] || tierInstructions.free}\n\nBe thorough, psychologically nuanced, and explicitly reference their exact numbers, houses, signs, and planetary chains.`,
          systemInstruction: `${ETHICAL_GUARDRAILS}\n\n${languageDirective(language)}`,
          thinkingLevel: ThinkingLevel.MEDIUM,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'An evocative, calm 5-9 word pattern archetype title for this person.',
              },
              executiveSummary: {
                type: Type.STRING,
                description: 'A deeply relatable 3-4 sentence synthesis speaking directly to the user.',
              },
              personalityOverview: {
                type: Type.STRING,
                description: 'Rich, nuanced multi-sentence analysis explaining their core behavioral architecture.',
              },
              emotionalTendencies: {
                type: Type.STRING,
                description: 'Psychologically insightful deep dive on how they process emotions and stress.',
              },
              currentLifePhase: {
                type: Type.STRING,
                description: 'Detailed explanation of their current Personal Year, Varshaphal, and Jupiter progression.',
              },
              careerDirection: {
                type: Type.STRING,
                description: 'Practical, non-fatalistic guidance on vocational alignment and work patterns.',
              },
              relationshipDynamics: {
                type: Type.STRING,
                description: 'Compassionate analysis of attachment rhythms, boundaries, and partnership balance.',
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4 specific, chart-anchored strengths.',
              },
              imbalanceAreas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4 non-fearful imbalance tendencies to bring awareness to.',
              },
              practicalActions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4 grounded remedies, habits, or symbolic balance actions.',
              },
              selfReflection: {
                type: Type.STRING,
                description: 'A thoughtful 2-sentence self-reflection prompt or journal question.',
              },
              deepSystemNotes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    points: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['title', 'points'],
                },
                description: 'Optional 2 specialized deep-dive sections tailored to the requested tier.',
              },
            },
            required: [
              'headline',
              'executiveSummary',
              'personalityOverview',
              'emotionalTendencies',
              'currentLifePhase',
              'careerDirection',
              'relationshipDynamics',
              'strengths',
              'imbalanceAreas',
              'practicalActions',
              'selfReflection',
            ],
          },
        });

        const parsed = JSON.parse(text || '{}');
        return { tier, ...parsed };
      },
      { forceRefresh: Boolean(forceRefresh) }
    );

    return res.json({ report });
  } catch (error: unknown) {
    return sendAiErrorResponse(
      res,
      '/api/ai/report',
      error,
      'Unable to generate your pattern intelligence report right now.'
    );
  }
});

app.post('/api/ai/full-analysis', async (req, res) => {
  try {
    const { chart, language = 'en', forceRefresh = false } = req.body;
    if (!chart || !chart.input?.fullName || !chart.numerology || !chart.lalKitab || !chart.bnn) {
      return res.status(400).json({ error: 'Complete birth pattern chart data is required.' });
    }

    const cacheKey = buildChartCacheKey('full-analysis', chart, `${language}`);

    const { value: dossier } = await aiResponseCache.getOrCompute(
      cacheKey,
      async () => {
        const ai = getGeminiClient();

    const fullContext = {
      subject: {
        name: chart.input.fullName,
        birthDate: chart.input.birthDate,
        birthTime: chart.input.birthTime || 'Not provided (Solar anchor applied)',
        birthPlace: chart.input.birthPlace || 'Not provided',
        age: chart.age,
        primaryConcern: chart.input.concern || 'Overall life clarity, career alignment, and emotional balance',
      },
      numerology: {
        driverNumber: chart.numerology.driverNumber,
        conductorNumber: chart.numerology.conductorNumber,
        kuaNumber: chart.numerology.kuaNumber,
        chaldean: {
          compound: chart.numerology.chaldeanCompound,
          single: chart.numerology.chaldeanSingle,
        },
        pythagorean: {
          expression: chart.numerology.pythagoreanExpression,
          soulUrge: chart.numerology.pythagoreanSoulUrge,
          personality: chart.numerology.pythagoreanPersonality,
        },
        loShuCounts: chart.numerology.loShuCounts,
        missingNumbers: chart.numerology.missingNumbers,
        repeatedNumbers: chart.numerology.repeatedNumbers,
        planes: chart.numerology.planes.map((p: any) => `${p.name}: ${p.status}`),
        personalYear: chart.numerology.personalYear,
        personalYearTheme: chart.numerology.personalYearTheme,
        upcomingYears: chart.numerology.nineYearTimeline
          .filter((y: any) => y.year >= 2026 && y.year <= 2029)
          .map((y: any) => `${y.year}: Personal Year ${y.personalYear} (${y.title})`),
      },
      planets: chart.planets.map((p: any) => ({
        planet: p.planet,
        sign: p.signName,
        degree: p.degree,
        lalKitabHouse: p.house,
        bnnDirection: p.direction,
        trine: p.trineGroup,
      })),
      lalKitab: {
        ascendantSign: chart.lalKitab.ascendantSign,
        hasExactTime: chart.lalKitab.hasExactTime,
        focusHouse: chart.lalKitab.focusHouse,
        varshaphalHouse: chart.lalKitab.varshaphalHouse,
        occupiedHouses: chart.lalKitab.houses
          .filter((h: any) => h.planets.length > 0)
          .map((h: any) => ({
            house: h.house,
            domain: h.domain,
            planets: h.planets,
            state: h.state,
          })),
      },
      bhriguNandiNadi: {
        dominantAxis: `${chart.bnn.dominantTrine.direction} (${chart.bnn.dominantTrine.trineName})`,
        dominantChain: chart.bnn.dominantTrine.chainSignature,
        allDirectionalChains: chart.bnn.chains.map((c: any) => ({
          direction: c.direction,
          trine: c.trineName,
          chain: c.chainSignature,
        })),
        jeevaChain: chart.bnn.jeevaChain,
        karmaChain: chart.bnn.karmaChain,
        jupiterProgressionSign: chart.bnn.jupiterProgressionSign,
        saturnCyclePhase: chart.bnn.saturnCyclePhase,
        milestones: chart.bnn.transformationMilestones,
      },
    };

    const prompt = `Produce an exhaustive, deeply insightful, 8-chapter FULL DETAILS ANALYSIS DOSSIER for this seeker based on their exact Lal Kitab, Bhrigu Nandi Nadi (BNN), and Classical Numerology blueprint.

Seeker Chart Data:
${JSON.stringify(fullContext, null, 2)}

REQUIREMENTS:
- Reference the seeker's exact planets, houses, signs, degrees, directional trines, Driver/Conductor numbers, Chaldean/Pythagorean values, and missing Lo Shu numbers throughout every chapter.
- Directly address their primary concern ("${fullContext.subject.primaryConcern}") across career, emotional, and timing chapters.
- Make every section rich, psychologically penetrating, warm, and practically actionable (never generic horoscopes, never fatalistic or fear-based).
- For Lal Kitab House Highlights, analyze the 4 most active/impactful houses from their chart.
- For BNN Planetary Interactions, decode 3 specific planetary chain interactions present in their directional trines.
- For Missing Numbers Guidance, analyze up to 4 of their actual missing Lo Shu numbers (if none are missing, analyze their 3 most prominent numbers as mastery lessons).
- For Quarterly Phases, provide a tailored Q1, Q2, Q3, and Q4 roadmap for the active year aligned to Personal Year ${chart.numerology.personalYear} and Varshaphal House ${chart.lalKitab.varshaphalHouse}.
- For the Remedy Protocol, provide 5 grounded, ethical, daily/weekly balance practices linking Lal Kitab, BNN, and Numerology.`;

    const { text } = await generateResilientContent(ai, {
      contents: prompt,
      systemInstruction: `${ETHICAL_GUARDRAILS}\n\n${languageDirective(language)}`,
      thinkingLevel: ThinkingLevel.HIGH,
      responseMimeType: 'application/json',
      responseSchema: {
          type: Type.OBJECT,
          properties: {
            dossierTitle: { type: Type.STRING },
            archetypeSubtitle: { type: Type.STRING },
            executiveOverview: { type: Type.STRING },
            corePolarity: {
              type: Type.OBJECT,
              properties: {
                gift: { type: Type.STRING },
                shadow: { type: Type.STRING },
                integrationPath: { type: Type.STRING },
              },
              required: ['gift', 'shadow', 'integrationPath'],
            },
            lalKitabDeepDive: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                varshaphalAnalysis: { type: Type.STRING },
                houseHighlights: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      house: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      planetsInvolved: { type: Type.STRING },
                      psychologicalPattern: { type: Type.STRING },
                      practicalShift: { type: Type.STRING },
                    },
                    required: ['house', 'title', 'planetsInvolved', 'psychologicalPattern', 'practicalShift'],
                  },
                },
                karmicPatterns: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      patternName: { type: Type.STRING },
                      rootDynamic: { type: Type.STRING },
                      consciousRewiring: { type: Type.STRING },
                    },
                    required: ['patternName', 'rootDynamic', 'consciousRewiring'],
                  },
                },
              },
              required: ['summary', 'varshaphalAnalysis', 'houseHighlights', 'karmicPatterns'],
            },
            bnnDeepDive: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                jeevaChainAnalysis: { type: Type.STRING },
                karmaChainAnalysis: { type: Type.STRING },
                directionalTrineAnalysis: { type: Type.STRING },
                planetaryInteractions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      chain: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                      lifeImpact: { type: Type.STRING },
                    },
                    required: ['chain', 'meaning', 'lifeImpact'],
                  },
                },
              },
              required: [
                'summary',
                'jeevaChainAnalysis',
                'karmaChainAnalysis',
                'directionalTrineAnalysis',
                'planetaryInteractions',
              ],
            },
            numerologyDeepDive: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                driverConductorSynergy: { type: Type.STRING },
                nameVibrations: { type: Type.STRING },
                repeatedEnergiesGuidance: { type: Type.STRING },
                missingNumbersGuidance: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      number: { type: Type.INTEGER },
                      lifeLesson: { type: Type.STRING },
                      cultivationHabit: { type: Type.STRING },
                    },
                    required: ['number', 'lifeLesson', 'cultivationHabit'],
                  },
                },
              },
              required: [
                'summary',
                'driverConductorSynergy',
                'nameVibrations',
                'repeatedEnergiesGuidance',
                'missingNumbersGuidance',
              ],
            },
            careerAndWealth: {
              type: Type.OBJECT,
              properties: {
                vocationalDirection: { type: Type.STRING },
                idealWorkEnvironments: { type: Type.ARRAY, items: { type: Type.STRING } },
                blindSpotsAtWork: { type: Type.ARRAY, items: { type: Type.STRING } },
                financialPsychology: { type: Type.STRING },
                ninetyDayStrategy: { type: Type.STRING },
              },
              required: [
                'vocationalDirection',
                'idealWorkEnvironments',
                'blindSpotsAtWork',
                'financialPsychology',
                'ninetyDayStrategy',
              ],
            },
            relationshipsAndEmotion: {
              type: Type.OBJECT,
              properties: {
                emotionalBlueprint: { type: Type.STRING },
                attachmentStyleInsight: { type: Type.STRING },
                communicationPatterns: { type: Type.STRING },
                recurringTriggers: { type: Type.ARRAY, items: { type: Type.STRING } },
                harmonyPractices: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'emotionalBlueprint',
                'attachmentStyleInsight',
                'communicationPatterns',
                'recurringTriggers',
                'harmonyPractices',
              ],
            },
            cycleRoadmap: {
              type: Type.OBJECT,
              properties: {
                currentPersonalYearDeepDive: { type: Type.STRING },
                quarterlyPhases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      quarter: { type: Type.STRING },
                      theme: { type: Type.STRING },
                      focusActions: { type: Type.STRING },
                      caution: { type: Type.STRING },
                    },
                    required: ['quarter', 'theme', 'focusActions', 'caution'],
                  },
                },
                threeYearOutlook: { type: Type.STRING },
              },
              required: ['currentPersonalYearDeepDive', 'quarterlyPhases', 'threeYearOutlook'],
            },
            remedyProtocol: {
              type: Type.OBJECT,
              properties: {
                philosophyNote: { type: Type.STRING },
                dailyHabits: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      practice: { type: Type.STRING },
                      cadence: { type: Type.STRING },
                      systemBasis: { type: Type.STRING },
                      rationale: { type: Type.STRING },
                    },
                    required: ['title', 'practice', 'cadence', 'systemBasis', 'rationale'],
                  },
                },
                reflectionPrompts: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['philosophyNote', 'dailyHabits', 'reflectionPrompts'],
            },
          },
          required: [
            'dossierTitle',
            'archetypeSubtitle',
            'executiveOverview',
            'corePolarity',
            'lalKitabDeepDive',
            'bnnDeepDive',
            'numerologyDeepDive',
            'careerAndWealth',
            'relationshipsAndEmotion',
            'cycleRoadmap',
            'remedyProtocol',
          ],
        },
      });

        return JSON.parse(text || '{}');
      },
      { forceRefresh: Boolean(forceRefresh) }
    );

    return res.json({ dossier });
  } catch (error: unknown) {
    return sendAiErrorResponse(
      res,
      '/api/ai/full-analysis',
      error,
      'Unable to generate your full 8-chapter analysis right now.'
    );
  }
});

app.post('/api/ai/compare', async (req, res) => {
  try {
    const { chart, language = 'en', forceRefresh = false } = req.body;
    if (!chart || !chart.numerology) {
      return res.status(400).json({ error: 'Valid chart data is required.' });
    }

    const cacheKey = buildChartCacheKey('compare', chart, `${language}`);

    const { value: parsed } = await aiResponseCache.getOrCompute(
      cacheKey,
      async () => {
        const ai = getGeminiClient();
        const prompt = `Compare how Lal Kitab, Bhrigu Nandi Nadi (BNN), and Numerology converge for ${chart.input.fullName} (DOB ${chart.input.birthDate}, Driver ${chart.numerology.driverNumber}, Conductor ${chart.numerology.conductorNumber}, Personal Year ${chart.numerology.personalYear}, Lal Kitab Focus House ${chart.lalKitab.focusHouse}, Varshaphal House ${chart.lalKitab.varshaphalHouse}, BNN Dominant Axis ${chart.bnn.dominantTrine.direction} ${chart.bnn.dominantTrine.trineName}, Jeeva Chain ${chart.bnn.jeevaChain}, Karma Chain ${chart.bnn.karmaChain}).
Produce 4 structured pillars: Emotional Patterns, Career Direction, Relationship Dynamics, and Current Cycle Timing. For each pillar, explain what Lal Kitab observes, what Bhrigu Nandi Nadi observes, what Numerology observes, and one unified practical synthesis.`;

        const { text } = await generateResilientContent(ai, {
          contents: prompt,
          systemInstruction: `${ETHICAL_GUARDRAILS}\n\n${languageDirective(language)}`,
          thinkingLevel: ThinkingLevel.LOW,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pillars: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pillar: { type: Type.STRING },
                    lalKitabView: { type: Type.STRING },
                    bnnView: { type: Type.STRING },
                    numerologyView: { type: Type.STRING },
                    unifiedClarity: { type: Type.STRING },
                  },
                  required: ['pillar', 'lalKitabView', 'bnnView', 'numerologyView', 'unifiedClarity'],
                },
              },
            },
            required: ['pillars'],
          },
        });

        return JSON.parse(text || '{}');
      },
      { forceRefresh: Boolean(forceRefresh) }
    );

    return res.json(parsed);
  } catch (error: unknown) {
    return sendAiErrorResponse(
      res,
      '/api/ai/compare',
      error,
      'Unable to generate the multi-system comparison right now.'
    );
  }
});

app.post('/api/ai/mentor', async (req, res) => {
  try {
    const { message, history = [], chart, focusTopic = 'General Clarity', language = 'en' } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const ai = getGeminiClient();

    const chartBrief = chart
      ? `Active Seeker Chart:
- Name: ${chart.input.fullName} (Age ${chart.age})
- Driver / Conductor: ${chart.numerology.driverNumber} / ${chart.numerology.conductorNumber}, Personal Year ${chart.numerology.personalYear} (${chart.numerology.personalYearTheme})
- Missing Lo Shu Numbers: ${chart.numerology.missingNumbers.join(', ') || 'None'}
- Lal Kitab Focus House: House ${chart.lalKitab.focusHouse}, Varshaphal House ${chart.lalKitab.varshaphalHouse}
- Bhrigu Nandi Nadi Dominant Axis: ${chart.bnn.dominantTrine.direction} (${chart.bnn.dominantTrine.trineName})
- Jeeva Chain: ${chart.bnn.jeevaChain} | Karma Chain: ${chart.bnn.karmaChain}
- Jupiter Progression Sign: ${chart.bnn.jupiterProgressionSign}
- Focus Topic: ${focusTopic}`
      : 'No birth chart provided yet; invite the user gently to enter their birth date for deeper chart-anchored insights while still offering thoughtful guidance.';

    const formattedHistory = Array.isArray(history)
      ? history.slice(-8).map((turn: any) => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(turn.content || '').slice(0, 1500) }],
        }))
      : [];

    const { text } = await generateResilientContent(ai, {
      contents: [
        ...formattedHistory,
        {
          role: 'user',
          parts: [{ text: message.slice(0, 2000) }],
        },
      ],
      systemInstruction: `${ETHICAL_GUARDRAILS}\n\n${languageDirective(language)}\n\n${chartBrief}\n\nKeep your reply warm, well-structured (2–3 crisp paragraphs plus 2 actionable reflection bullets), concise, and deeply human.`,
      thinkingLevel: ThinkingLevel.LOW,
    });

    return res.json({ reply: text });
  } catch (error: unknown) {
    return sendAiErrorResponse(
      res,
      '/api/ai/mentor',
      error,
      'Unable to reach the AI Spiritual Mentor right now.'
    );
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SutraAI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
