export type LanguageCode = 'en' | 'hi' | 'hinglish';
export type ReportTier = 'free' | 'level1' | 'level2' | 'level3';

export interface BirthInput {
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime?: string; // HH:MM
  birthPlace?: string;
  concern?: string;
}

export interface LoShuPlane {
  name: string;
  numbers: number[];
  status: 'complete' | 'partial' | 'open';
  meaning: string;
}

export interface NumerologyProfile {
  driverNumber: number; // Mulank
  conductorNumber: number; // Bhagyank
  kuaNumber: number;
  chaldeanCompound: number;
  chaldeanSingle: number;
  pythagoreanExpression: number;
  pythagoreanSoulUrge: number;
  pythagoreanPersonality: number;
  loShuCounts: Record<number, number>; // 1..9
  missingNumbers: number[];
  repeatedNumbers: { num: number; count: number; theme: string }[];
  planes: LoShuPlane[];
  personalYear: number;
  personalYearTheme: string;
  nineYearTimeline: { year: number; personalYear: number; title: string; focus: string; intensity: number }[];
}

export type PlanetName =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export interface PlanetaryPosition {
  planet: PlanetName;
  symbol: string;
  signIndex: number; // 0..11 (Aries..Pisces)
  signName: string;
  degree: number; // 0..29.9
  house: number; // 1..12
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  direction: 'East' | 'South' | 'West' | 'North';
  trineGroup: 'Dharma (1-5-9)' | 'Artha (2-6-10)' | 'Kama (3-7-11)' | 'Moksha (4-8-12)';
  archetype: string;
}

export interface LalKitabHouseAnalysis {
  house: number;
  domain: string;
  planets: PlanetName[];
  state: 'Active & Harmonious' | 'High Intensity' | 'Dormant / Reflective';
  tendency: string;
  balanceAction: string;
}

export interface LalKitabProfile {
  ascendantSign: string;
  hasExactTime: boolean;
  houses: LalKitabHouseAnalysis[];
  focusHouse: number;
  varshaphalHouse: number;
  karmicTendencies: {
    name: string;
    origin: string;
    psychologicalPattern: string;
    practicalBalance: string;
  }[];
  emotionalBlocks: string[];
  relationshipTendency: string;
  financialTendency: string;
  symbolicBalanceActions: { title: string; practice: string; rationale: string }[];
}

export interface BnnDirectionalChain {
  direction: 'East' | 'South' | 'West' | 'North';
  trineName: 'Dharma (1-5-9)' | 'Artha (2-6-10)' | 'Kama (3-7-11)' | 'Moksha (4-8-12)';
  planets: PlanetaryPosition[];
  chainSignature: string;
  theme: string;
}

export interface BnnProfile {
  dominantTrine: BnnDirectionalChain;
  chains: BnnDirectionalChain[];
  jeevaChain: string; // Jupiter-centered chain
  karmaChain: string; // Saturn-centered chain
  currentAge: number;
  jupiterProgressionSign: string;
  saturnCyclePhase: string;
  transformationMilestones: {
    age: number;
    year: number;
    cycle: string;
    theme: string;
    guidance: string;
  }[];
  directionalGuidance: string;
}

export interface AncientPatternChart {
  input: BirthInput;
  age: number;
  numerology: NumerologyProfile;
  planets: PlanetaryPosition[];
  lalKitab: LalKitabProfile;
  bnn: BnnProfile;
  dailyInsight: {
    dateLabel: string;
    resonanceNumber: number;
    headline: string;
    guidance: string;
    microPractice: string;
  };
}

const SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const;

const ELEMENTS: ('Fire' | 'Earth' | 'Air' | 'Water')[] = ['Fire', 'Earth', 'Air', 'Water'];
const DIRECTIONS: ('East' | 'South' | 'West' | 'North')[] = ['East', 'South', 'West', 'North'];
const TRINE_NAMES: ('Dharma (1-5-9)' | 'Artha (2-6-10)' | 'Kama (3-7-11)' | 'Moksha (4-8-12)')[] = [
  'Dharma (1-5-9)',
  'Artha (2-6-10)',
  'Kama (3-7-11)',
  'Moksha (4-8-12)',
];

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function reduceToSingleDigit(n: number): number {
  let val = Math.abs(Math.floor(n));
  if (val === 0) return 9;
  while (val > 9) {
    val = String(val)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return val;
}

const PERSONAL_YEAR_THEMES: Record<number, { title: string; focus: string; intensity: number }> = {
  1: { title: 'Initiation & Self-Authorship', focus: 'Planting fresh intentions, reclaiming agency, and starting independent chapters.', intensity: 88 },
  2: { title: 'Attunement & Partnership', focus: 'Patience, emotional reciprocity, listening closely, and cultivating steady alliances.', intensity: 64 },
  3: { title: 'Creative Expression & Voice', focus: 'Articulating ideas, expanding visibility, and releasing perfectionism.', intensity: 82 },
  4: { title: 'Structure & Grounded Craft', focus: 'Building durable systems, tending to physical routines, and simplifying clutter.', intensity: 76 },
  5: { title: 'Movement & Adaptive Change', focus: 'Navigating pivots with curiosity, expanding horizons, and letting go of rigidity.', intensity: 92 },
  6: { title: 'Harmony & Relational Responsibility', focus: 'Nurturing home, restoring mutual care, and aligning work with personal values.', intensity: 74 },
  7: { title: 'Inner Inquiry & Distillation', focus: 'Stepping back from noise, refining intuition, and researching deeper purpose.', intensity: 68 },
  8: { title: 'Mastery & Material Alignment', focus: 'Stepping into leadership, clarifying financial boundaries, and harvesting past discipline.', intensity: 95 },
  9: { title: 'Completion & Wise Release', focus: 'Honoring lessons learned, closing outdated loops, and preparing space for renewal.', intensity: 80 },
};

const REPEATED_ENERGY_THEMES: Record<number, string> = {
  1: 'Strong expressive drive; benefit from balancing self-reliance with receptive listening.',
  2: 'Heightened emotional sensitivity; thrives when paired with clear personal boundaries.',
  3: 'Rich imaginative momentum; grounded by choosing one focal project at a time.',
  4: 'Methodical persistence; flourishes when perfectionism gives way to flexible iteration.',
  5: 'Restless curiosity and versatility; stabilized by consistent daily anchors.',
  6: 'Deep devotion to family and aesthetics; strengthened by avoiding over-responsibility.',
  7: 'Intense analytical introspection; balanced by sharing inner insights with trusted peers.',
  8: 'Focused executive stamina; harmonizes when ambition is paired with rest and trust.',
  9: 'Compassionate idealism; sustained by channeling empathy into concrete, sustainable acts.',
};

const HOUSE_DOMAINS: Record<number, { domain: string; balanceAction: string }> = {
  1: { domain: 'Self-Identity & Vitality', balanceAction: 'Begin mornings with 10 minutes of natural sunlight and an uncluttered intention.' },
  2: { domain: 'Resources, Values & Speech', balanceAction: 'Practice deliberate, unhurried speech and keep a transparent weekly financial ledger.' },
  3: { domain: 'Courage, Effort & Sibling Bonds', balanceAction: 'Channel restlessness into physical craft, writing, or disciplined skill-building.' },
  4: { domain: 'Emotional Foundation & Home', balanceAction: 'Keep your living space serene and create a device-free evening wind-down ritual.' },
  5: { domain: 'Creative Intelligence & Expression', balanceAction: 'Dedicate uninterrupted weekly time to learning, mentoring, or unjudged creative play.' },
  6: { domain: 'Daily Rhythm, Service & Resilience', balanceAction: 'Simplify workflows into repeatable checklists and honor steady hydration and movement.' },
  7: { domain: 'Partnerships & Mirror Dynamics', balanceAction: 'Replace silent assumptions with clear, compassionate check-ins in close relationships.' },
  8: { domain: 'Depth, Research & Transformation', balanceAction: 'Journal recurring triggers to transform hidden anxieties into clear self-understanding.' },
  9: { domain: 'Purpose, Mentorship & Philosophy', balanceAction: 'Study timeless wisdom or consult grounded mentors before major directional shifts.' },
  10: { domain: 'Vocation, Responsibility & Craft', balanceAction: 'Align career milestones with long-term integrity rather than short-term external approval.' },
  11: { domain: 'Community, Gains & Aspirations', balanceAction: 'Cultivate reciprocal friendships and invest energy in collaborative circles.' },
  12: { domain: 'Rest, Solitude & Subconscious Renewal', balanceAction: 'Protect quality sleep and schedule regular quiet retreats to reset nervous-system load.' },
};

const PLANET_META: Record<PlanetName, { symbol: string; archetype: string; periodDays: number; epochLon: number }> = {
  Sun: { symbol: '☉', archetype: 'Core Vitality & Direction', periodDays: 365.256, epochLon: 256.5 },
  Moon: { symbol: '☽', archetype: 'Emotional Tide & Mind', periodDays: 27.32166, epochLon: 218.3 },
  Mars: { symbol: '♂', archetype: 'Drive, Boundaries & Action', periodDays: 686.98, epochLon: 332.0 },
  Mercury: { symbol: '☿', archetype: 'Intellect, Speech & Patterning', periodDays: 87.969, epochLon: 249.0 },
  Jupiter: { symbol: '♃', archetype: 'Jeeva (Life Force) & Wisdom', periodDays: 4332.59, epochLon: 10.2 },
  Venus: { symbol: '♀', archetype: 'Harmony, Value & Connection', periodDays: 224.701, epochLon: 215.4 },
  Saturn: { symbol: '♄', archetype: 'Karma, Discipline & Endurance', periodDays: 10759.22, epochLon: 22.8 },
  Rahu: { symbol: '☊', archetype: 'Uncharted Hunger & Innovation', periodDays: -6793.5, epochLon: 101.2 },
  Ketu: { symbol: '☋', archetype: 'Detachment, Mastery & Insight', periodDays: -6793.5, epochLon: 281.2 },
};

function computeJulianDaysSinceJ2000(birthDate: string, birthTime?: string): number {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = Number(yStr) || 1995;
  const month = Number(mStr) || 6;
  const day = Number(dStr) || 15;
  let hourFloat = 12.0;
  if (birthTime && /^\d{2}:\d{2}$/.test(birthTime)) {
    const [h, m] = birthTime.split(':').map(Number);
    hourFloat = h + m / 60;
  }
  const utcMs = Date.UTC(year, month - 1, day, Math.floor(hourFloat), Math.round((hourFloat % 1) * 60));
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  return (utcMs - j2000Ms) / 86400000;
}

function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

function computeNumerology(fullName: string, birthDate: string, refYear = 2026): NumerologyProfile {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const day = Number(dStr) || 1;
  const month = Number(mStr) || 1;
  const year = Number(yStr) || 1995;

  const driverNumber = reduceToSingleDigit(day);
  const conductorNumber = reduceToSingleDigit(
    `${yStr || ''}${mStr || ''}${dStr || ''}`
      .replace(/\D/g, '')
      .split('')
      .reduce((acc, d) => acc + Number(d), 0)
  );
  const yearReduced = reduceToSingleDigit(year);
  const kuaNumber = reduceToSingleDigit(11 - yearReduced) || 5;

  const cleanLetters = fullName.toUpperCase().replace(/[^A-Z]/g, '');
  let chaldeanCompound = 0;
  let pythagoreanAll = 0;
  let pythagoreanVowels = 0;
  let pythagoreanConsonants = 0;

  for (const ch of cleanLetters) {
    chaldeanCompound += CHALDEAN_MAP[ch] || 0;
    const pVal = PYTHAGOREAN_MAP[ch] || 0;
    pythagoreanAll += pVal;
    if (VOWELS.has(ch)) {
      pythagoreanVowels += pVal;
    } else {
      pythagoreanConsonants += pVal;
    }
  }

  const loShuCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const dobDigits = `${yStr || ''}${mStr || ''}${dStr || ''}`.replace(/\D/g, '');
  for (const ch of dobDigits) {
    const n = Number(ch);
    if (n >= 1 && n <= 9) loShuCounts[n] += 1;
  }
  // Include Driver (if day > 9 and not 10/20/30) and Conductor in Lo Shu Grid
  if (day > 9 && day % 10 !== 0) loShuCounts[driverNumber] += 1;
  loShuCounts[conductorNumber] += 1;

  const missingNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => loShuCounts[n] === 0);
  const repeatedNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .filter((n) => loShuCounts[n] >= 2)
    .map((num) => ({
      num,
      count: loShuCounts[num],
      theme: REPEATED_ENERGY_THEMES[num],
    }));

  const evalPlane = (name: string, numbers: number[], meaning: string): LoShuPlane => {
    const present = numbers.filter((n) => loShuCounts[n] > 0).length;
    return {
      name,
      numbers,
      status: present === 3 ? 'complete' : present >= 2 ? 'partial' : 'open',
      meaning,
    };
  };

  const planes: LoShuPlane[] = [
    evalPlane('Mental Plane (4-9-2)', [4, 9, 2], 'Strategic memory, synthesis, and intellectual clarity.'),
    evalPlane('Emotional Plane (3-5-7)', [3, 5, 7], 'Heart-centered empathy, intuition, and emotional equilibrium.'),
    evalPlane('Practical Plane (8-1-6)', [8, 1, 6], 'Grounded execution, material stewardship, and steady follow-through.'),
    evalPlane('Thought Plane (4-3-8)', [4, 3, 8], 'Structured vision, planning discipline, and long-horizon thinking.'),
    evalPlane('Will Plane (9-5-1)', [9, 5, 1], 'Inner resolve, resilience through setbacks, and decisive alignment.'),
    evalPlane('Action Plane (2-7-6)', [2, 7, 6], 'Responsive momentum, relational care, and hands-on adaptability.'),
  ];

  const computePersonalYear = (targetYear: number) =>
    reduceToSingleDigit(day + month + reduceToSingleDigit(targetYear));

  const personalYear = computePersonalYear(refYear);
  const nineYearTimeline = Array.from({ length: 9 }, (_, i) => {
    const yr = refYear - 2 + i;
    const py = computePersonalYear(yr);
    const meta = PERSONAL_YEAR_THEMES[py];
    return {
      year: yr,
      personalYear: py,
      title: meta.title,
      focus: meta.focus,
      intensity: meta.intensity,
    };
  });

  return {
    driverNumber,
    conductorNumber,
    kuaNumber,
    chaldeanCompound,
    chaldeanSingle: reduceToSingleDigit(chaldeanCompound || driverNumber),
    pythagoreanExpression: reduceToSingleDigit(pythagoreanAll || conductorNumber),
    pythagoreanSoulUrge: reduceToSingleDigit(pythagoreanVowels || driverNumber),
    pythagoreanPersonality: reduceToSingleDigit(pythagoreanConsonants || conductorNumber),
    loShuCounts,
    missingNumbers,
    repeatedNumbers,
    planes,
    personalYear,
    personalYearTheme: PERSONAL_YEAR_THEMES[personalYear].title,
    nineYearTimeline,
  };
}

export function calculateAncientPatternChart(input: BirthInput): AncientPatternChart {
  const safeName = input.fullName.trim() || 'Seeker';
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(input.birthDate) ? input.birthDate : '1994-08-18';
  const currentYear = 2026;
  const birthYear = Number(safeDate.split('-')[0]) || 1994;
  const age = Math.max(1, currentYear - birthYear);

  const numerology = computeNumerology(safeName, safeDate, currentYear);
  const days = computeJulianDaysSinceJ2000(safeDate, input.birthTime);

  // Ascendant estimation based on Sun longitude + local sidereal time of day
  const sunMeanSidereal = normalizeDeg(PLANET_META.Sun.epochLon + (360 / PLANET_META.Sun.periodDays) * days);
  const hasExactTime = Boolean(input.birthTime && /^\d{2}:\d{2}$/.test(input.birthTime));
  let hourFloat = 6.0; // Sunrise anchor if time omitted
  if (hasExactTime && input.birthTime) {
    const [h, m] = input.birthTime.split(':').map(Number);
    hourFloat = h + m / 60;
  }
  // Place hash nudges local longitude modestly if city is provided
  const placeOffsetDeg = input.birthPlace
    ? ((input.birthPlace.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 24) - 12) * 1.2
    : 0;
  const ascendantDeg = normalizeDeg(sunMeanSidereal + (hourFloat - 6) * 15 + placeOffsetDeg);
  const ascendantSignIndex = Math.floor(ascendantDeg / 30);

  const planetOrder: PlanetName[] = [
    'Sun',
    'Moon',
    'Mars',
    'Mercury',
    'Jupiter',
    'Venus',
    'Saturn',
    'Rahu',
    'Ketu',
  ];

  const planets: PlanetaryPosition[] = planetOrder.map((planet) => {
    const meta = PLANET_META[planet];
    let lon = normalizeDeg(meta.epochLon + (360 / meta.periodDays) * days);
    // Keep Mercury & Venus astronomically bound near the Sun
    if (planet === 'Mercury') {
      const elongation = Math.sin((days / 115.88) * Math.PI * 2) * 23;
      lon = normalizeDeg(sunMeanSidereal + elongation);
    } else if (planet === 'Venus') {
      const elongation = Math.sin((days / 583.92) * Math.PI * 2) * 44;
      lon = normalizeDeg(sunMeanSidereal + elongation);
    }
    const signIndex = Math.floor(lon / 30);
    const degree = Number((lon % 30).toFixed(1));
    const house = ((signIndex - ascendantSignIndex + 12) % 12) + 1;
    const mod4 = signIndex % 4;

    return {
      planet,
      symbol: meta.symbol,
      signIndex,
      signName: SIGNS[signIndex],
      degree,
      house,
      element: ELEMENTS[mod4],
      direction: DIRECTIONS[mod4],
      trineGroup: TRINE_NAMES[mod4],
      archetype: meta.archetype,
    };
  });

  // --- Lal Kitab Analysis ---
  const houses: LalKitabHouseAnalysis[] = Array.from({ length: 12 }, (_, idx) => {
    const h = idx + 1;
    const occupants = planets.filter((p) => p.house === h).map((p) => p.planet);
    const domainInfo = HOUSE_DOMAINS[h];
    let state: LalKitabHouseAnalysis['state'] = 'Dormant / Reflective';
    let tendency = `House ${h} (${domainInfo.domain}) currently operates quietly, responding to conscious habits rather than external friction.`;

    if (occupants.length >= 2) {
      state = 'High Intensity';
      tendency = `${occupants.join(' + ')} converge in House ${h}, creating concentrated momentum and occasional inner tug-of-war around ${domainInfo.domain.toLowerCase()}.`;
    } else if (occupants.length === 1) {
      state = 'Active & Harmonious';
      tendency = `${occupants[0]} illuminates House ${h}, giving direct awareness and natural leverage in ${domainInfo.domain.toLowerCase()}.`;
    }

    return {
      house: h,
      domain: domainInfo.domain,
      planets: occupants,
      state,
      tendency,
      balanceAction: domainInfo.balanceAction,
    };
  });

  // Pick focus house: highest intensity house or Saturn/Rahu house
  const saturnPos = planets.find((p) => p.planet === 'Saturn')!;
  const jupiterPos = planets.find((p) => p.planet === 'Jupiter')!;
  const moonPos = planets.find((p) => p.planet === 'Moon')!;
  const venusPos = planets.find((p) => p.planet === 'Venus')!;
  const rahuPos = planets.find((p) => p.planet === 'Rahu')!;

  const busyHouse = houses.find((h) => h.planets.length >= 2)?.house || saturnPos.house;
  const varshaphalHouse = ((age % 12) + 1);

  const karmicTendencies = [
    {
      name: 'Self-Expectation & Ancestral Duty Pattern',
      origin: `House ${jupiterPos.house} (${jupiterPos.planet}) · House ${saturnPos.house} (${saturnPos.planet})`,
      psychologicalPattern:
        'A subtle tendency to carry responsibility for others’ peace before checking your own emotional bandwidth.',
      practicalBalance:
        'Name one clear boundary each week and honor mentorship or learning without seeking perfection.',
    },
    {
      name: 'Emotional Reciprocity & Belonging Pattern',
      origin: `House ${moonPos.house} (${moonPos.planet}) · House ${venusPos.house} (${venusPos.planet})`,
      psychologicalPattern:
        'Oscillating between deep generosity in close ties and quiet withdrawal when appreciation feels unspoken.',
      practicalBalance:
        'Express needs directly in calm moments and cultivate an uncluttered, restful sanctuary at home.',
    },
    {
      name: 'Restless Ambition & Focus Pattern',
      origin: `House ${rahuPos.house} (${rahuPos.planet}) · Personal Year ${numerology.personalYear}`,
      psychologicalPattern:
        'Mental acceleration toward future outcomes that can occasionally disconnect you from present progress.',
      practicalBalance:
        'Anchor ambitious goals to a 90-day concrete habit rather than chasing simultaneous breakthroughs.',
    },
  ];

  const lalKitab: LalKitabProfile = {
    ascendantSign: SIGNS[ascendantSignIndex],
    hasExactTime,
    houses,
    focusHouse: busyHouse,
    varshaphalHouse,
    karmicTendencies,
    emotionalBlocks: [
      `Over-analyzing unspoken cues in ${HOUSE_DOMAINS[moonPos.house].domain.toLowerCase()} (Moon in House ${moonPos.house}).`,
      `Delaying self-permission until every external condition feels secured (Saturn in House ${saturnPos.house}).`,
    ],
    relationshipTendency: `With Venus anchored in House ${venusPos.house} (${HOUSE_DOMAINS[venusPos.house].domain}), fulfillment deepens when emotional honesty and shared rhythm replace silent guessing.`,
    financialTendency: `Prosperity builds most steadily through House ${busyHouse} discipline and clear separation between emotional generosity and long-term reserves.`,
    symbolicBalanceActions: [
      {
        title: `House ${busyHouse} Grounding Ritual`,
        practice: HOUSE_DOMAINS[busyHouse].balanceAction,
        rationale: `Calms concentrated planetary momentum in House ${busyHouse} through steady nervous-system patterning.`,
      },
      {
        title: 'Varshaphal Annual Focus',
        practice: HOUSE_DOMAINS[varshaphalHouse].balanceAction,
        rationale: `Aligns your age-${age} annual cycle (House ${varshaphalHouse}: ${HOUSE_DOMAINS[varshaphalHouse].domain}) with deliberate daily habits.`,
      },
      {
        title: 'Symbolic Contribution (Seva Balance)',
        practice: 'Offer quiet, unannounced support—sharing knowledge, nourishing food, or attentive listening—once a week.',
        rationale: 'In Lal Kitab psychology, unattached generosity dissolves subtle scarcity loops and strengthens Jupiterian clarity.',
      },
    ],
  };

  // --- Bhrigu Nandi Nadi (BNN) Analysis ---
  const trineThemes: Record<'East' | 'South' | 'West' | 'North', string> = {
    East: 'Dharma Trine (1-5-9): Purpose-led direction, ethical leadership, and creative self-expression.',
    South: 'Artha Trine (2-6-10): Craft mastery, steady resource-building, and tangible contribution.',
    West: 'Kama Trine (3-7-11): Relational intelligence, communicative bridges, and collaborative growth.',
    North: 'Moksha Trine (4-8-12): Emotional depth, intuitive renewal, and transformative inner clarity.',
  };

  const chains: BnnDirectionalChain[] = DIRECTIONS.map((dir, i) => {
    const groupPlanets = planets
      .filter((p) => p.direction === dir)
      .sort((a, b) => a.degree - b.degree);
    const sig =
      groupPlanets.length > 0
        ? groupPlanets.map((p) => `${p.planet} (${p.signName.slice(0, 3)})`).join(' → ')
        : 'Open Directional Channel (Activated via Transit)';
    return {
      direction: dir,
      trineName: TRINE_NAMES[i],
      planets: groupPlanets,
      chainSignature: sig,
      theme: trineThemes[dir],
    };
  });

  const dominantTrine = [...chains].sort((a, b) => b.planets.length - a.planets.length)[0];

  const jupTrine = chains.find((c) => c.direction === jupiterPos.direction)!;
  const satTrine = chains.find((c) => c.direction === saturnPos.direction)!;

  const jeevaChain =
    jupTrine.planets.length > 1
      ? jupTrine.planets.map((p) => p.planet).join(' → ')
      : `Jupiter (${jupiterPos.signName}) → 2nd House Progression (${SIGNS[(jupiterPos.signIndex + 1) % 12]})`;

  const karmaChain =
    satTrine.planets.length > 1
      ? satTrine.planets.map((p) => p.planet).join(' → ')
      : `Saturn (${saturnPos.signName}) → Craft Axis (${SIGNS[(saturnPos.signIndex + 4) % 12]})`;

  const jupProgSignIndex = (jupiterPos.signIndex + (age % 12)) % 12;
  const jupiterProgressionSign = SIGNS[jupProgSignIndex];
  const saturnCyclePhase =
    age < 28
      ? 'First Saturn Foundation Cycle (Building Core Identity & Craft)'
      : age <= 31
        ? 'Saturn Return Threshold (Major Structural Realignment)'
        : age < 56
          ? 'Second Saturn Mastery Cycle (Refining Authority & Contribution)'
          : 'Third Saturn Wisdom Cycle (Mentorship & Legacy Integration)';

  const milestoneAges = [
    Math.max(18, age - 4),
    age,
    age + 2,
    age + 5,
    age + 9,
  ];

  const transformationMilestones = milestoneAges.map((mAge, idx) => {
    const yr = birthYear + mAge;
    const progSign = SIGNS[(jupiterPos.signIndex + (mAge % 12)) % 12];
    const progDir = DIRECTIONS[(jupiterPos.signIndex + (mAge % 12)) % 4];
    const themes = [
      'Foundational Pattern Awakening',
      'Active Directional Alignment (Now)',
      'Relational & Vocation Recalibration',
      'Structural Expansion & Synthesis',
      'Long-Arc Wisdom Consolidation',
    ];
    const guidances = [
      `Jupiter progressed through ${progSign} (${progDir}), surfacing early lessons in self-trust.`,
      `Active Jupiter cycle in ${progSign} (${progDir}) invites focused clarity over scattered commitments.`,
      `Next ${progDir}-trine shift in ${progSign} favors deliberate partnership and career positioning.`,
      `Mid-arc progression into ${progSign} rewards accumulated discipline and authentic leadership.`,
      `Long-range ${progSign} harmonic integrates emotional peace with tangible creative legacy.`,
    ];
    return {
      age: mAge,
      year: yr,
      cycle: `Jupiter in ${progSign} (${progDir})`,
      theme: themes[idx],
      guidance: guidances[idx],
    };
  });

  const bnn: BnnProfile = {
    dominantTrine,
    chains,
    jeevaChain,
    karmaChain,
    currentAge: age,
    jupiterProgressionSign,
    saturnCyclePhase,
    transformationMilestones,
    directionalGuidance: `Your primary Nadi cluster flows along the ${dominantTrine.direction} Axis (${dominantTrine.trineName}). At age ${age}, Jeeva (Jupiter) activates ${jupiterProgressionSign}, signaling that clear progress comes from aligning daily work (${karmaChain}) with your inner compass (${jeevaChain}).`,
  };

  // --- Daily Insight ---
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const resonanceNumber = reduceToSingleDigit(numerology.driverNumber + dayOfYear);
  const dailyNotes: Record<number, { headline: string; guidance: string; microPractice: string }> = {
    1: {
      headline: 'Lead with quiet conviction today',
      guidance: 'Your chart responds well to clean first steps rather than waiting for unanimous consensus.',
      microPractice: 'Complete the single task you have postponed longest before midday.',
    },
    2: {
      headline: 'Listen beneath the surface',
      guidance: 'Subtle emotional pacing reveals more clarity today than pushing for immediate answers.',
      microPractice: 'Pause three breaths before responding in any sensitive conversation.',
    },
    3: {
      headline: 'Give structure to a fresh idea',
      guidance: 'Creative intuition is active; capture thoughts visibly so they become actionable.',
      microPractice: 'Write down three unfiltered insights and pick one small step to test.',
    },
    4: {
      headline: 'Tend to the quiet foundations',
      guidance: 'Small logistical order creates disproportionate mental calm in your current cycle.',
      microPractice: 'Clear one physical or digital workspace and review your week’s priorities.',
    },
    5: {
      headline: 'Stay nimble amid shifting rhythms',
      guidance: 'Unexpected changes carry useful signal when met with curiosity instead of tension.',
      microPractice: 'Take a 15-minute walk without notifications to reset your perspective.',
    },
    6: {
      headline: 'Restore balance between giving and receiving',
      guidance: 'Relational harmony grows strongest when your own energy is respected equally.',
      microPractice: 'Express one genuine appreciation and set one gentle boundary today.',
    },
    7: {
      headline: 'Protect space for reflection',
      guidance: 'Pattern recognition sharpens in stillness; step back from external comparison.',
      microPractice: 'Spend ten quiet minutes journaling what feels genuinely aligned this month.',
    },
    8: {
      headline: 'Align ambition with steady execution',
      guidance: 'Practical discernment is favored today—measure decisions by six-month durability.',
      microPractice: 'Audit one financial or career commitment and prune unnecessary friction.',
    },
    9: {
      headline: 'Release what has completed its purpose',
      guidance: 'Clarity expands when you gently close open loops instead of carrying outdated expectations.',
      microPractice: 'Let go of one lingering obligation or self-criticism with deliberate grace.',
    },
  };

  const dailyMeta = dailyNotes[resonanceNumber];
  const dateLabel = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    input: {
      ...input,
      fullName: safeName,
      birthDate: safeDate,
    },
    age,
    numerology,
    planets,
    lalKitab,
    bnn,
    dailyInsight: {
      dateLabel,
      resonanceNumber,
      ...dailyMeta,
    },
  };
}
