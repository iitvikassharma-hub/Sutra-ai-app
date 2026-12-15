import { jsPDF } from 'jspdf';
import { AncientPatternChart, ReportTier } from './ancientEngine';

export interface AiReportData {
  tier: ReportTier;
  headline: string;
  executiveSummary: string;
  personalityOverview: string;
  emotionalTendencies: string;
  currentLifePhase: string;
  careerDirection: string;
  relationshipDynamics: string;
  strengths: string[];
  imbalanceAreas: string[];
  practicalActions: string[];
  selfReflection: string;
  deepSystemNotes?: {
    title: string;
    points: string[];
  }[];
}

export interface FullAnalysisDossier {
  dossierTitle: string;
  archetypeSubtitle: string;
  executiveOverview: string;
  corePolarity: {
    gift: string;
    shadow: string;
    integrationPath: string;
  };
  lalKitabDeepDive: {
    summary: string;
    varshaphalAnalysis: string;
    houseHighlights: {
      house: number;
      title: string;
      planetsInvolved: string;
      psychologicalPattern: string;
      practicalShift: string;
    }[];
    karmicPatterns: {
      patternName: string;
      rootDynamic: string;
      consciousRewiring: string;
    }[];
  };
  bnnDeepDive: {
    summary: string;
    jeevaChainAnalysis: string;
    karmaChainAnalysis: string;
    directionalTrineAnalysis: string;
    planetaryInteractions: {
      chain: string;
      meaning: string;
      lifeImpact: string;
    }[];
  };
  numerologyDeepDive: {
    summary: string;
    driverConductorSynergy: string;
    nameVibrations: string;
    repeatedEnergiesGuidance: string;
    missingNumbersGuidance: {
      number: number;
      lifeLesson: string;
      cultivationHabit: string;
    }[];
  };
  careerAndWealth: {
    vocationalDirection: string;
    idealWorkEnvironments: string[];
    blindSpotsAtWork: string[];
    financialPsychology: string;
    ninetyDayStrategy: string;
  };
  relationshipsAndEmotion: {
    emotionalBlueprint: string;
    attachmentStyleInsight: string;
    communicationPatterns: string;
    recurringTriggers: string[];
    harmonyPractices: string[];
  };
  cycleRoadmap: {
    currentPersonalYearDeepDive: string;
    quarterlyPhases: {
      quarter: string;
      theme: string;
      focusActions: string;
      caution: string;
    }[];
    threeYearOutlook: string;
  };
  remedyProtocol: {
    philosophyNote: string;
    dailyHabits: {
      title: string;
      practice: string;
      cadence: string;
      systemBasis: string;
      rationale: string;
    }[];
    reflectionPrompts: string[];
  };
}

export function exportFullDossierPdf(chart: AncientPatternChart, dossier: FullAnalysisDossier) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 54;

  const paintPageBg = () => {
    doc.setFillColor(10, 10, 18);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      paintPageBg();
      y = 54;
    }
  };

  paintPageBg();

  // Cover Header
  doc.setTextColor(212, 175, 55);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text('SutraAI', margin, y);

  doc.setTextColor(170, 168, 186);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('COMPLETE 8-CHAPTER PATTERN INTELLIGENCE DOSSIER', pageWidth - margin, y, {
    align: 'right',
  });

  y += 14;
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 28;

  doc.setTextColor(244, 241, 234);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(dossier.dossierTitle, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 26 + 6;

  doc.setTextColor(212, 175, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const subLines = doc.splitTextToSize(dossier.archetypeSubtitle, maxWidth);
  doc.text(subLines, margin, y);
  y += subLines.length * 15 + 10;

  doc.setTextColor(186, 183, 198);
  doc.setFontSize(9.5);
  const metaLine = [
    `Subject: ${chart.input.fullName}`,
    `DOB: ${chart.input.birthDate}`,
    chart.input.birthTime ? `Time: ${chart.input.birthTime}` : null,
    chart.input.birthPlace ? `Place: ${chart.input.birthPlace}` : null,
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(metaLine, margin, y);
  y += 24;

  const addChapterTitle = (num: string, title: string) => {
    ensureSpace(56);
    doc.setDrawColor(50, 48, 72);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;
    doc.setTextColor(212, 175, 55);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`CHAPTER ${num}`, margin, y);
    y += 16;
    doc.setTextColor(244, 241, 234);
    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    doc.text(title, margin, y);
    y += 18;
  };

  const addParagraph = (label: string | null, text: string) => {
    if (!text) return;
    ensureSpace(44);
    if (label) {
      doc.setTextColor(212, 175, 55);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(label, margin, y);
      y += 14;
    }
    doc.setTextColor(224, 221, 234);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(14);
      doc.text(line, margin, y);
      y += 13.5;
    }
    y += 10;
  };

  const addBullets = (label: string, items: string[]) => {
    if (!items?.length) return;
    ensureSpace(40);
    doc.setTextColor(212, 175, 55);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(label, margin, y);
    y += 14;
    doc.setTextColor(224, 221, 234);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const item of items) {
      const lines = doc.splitTextToSize(`•  ${item}`, maxWidth - 8);
      ensureSpace(lines.length * 13.5 + 4);
      doc.text(lines, margin + 4, y);
      y += lines.length * 13.5 + 4;
    }
    y += 8;
  };

  addChapterTitle('01', 'Core Archetype & Psychological Blueprint');
  addParagraph(null, dossier.executiveOverview);
  addParagraph('Primary Gift', dossier.corePolarity.gift);
  addParagraph('Growth Edge (Shadow Tendency)', dossier.corePolarity.shadow);
  addParagraph('Integration Path', dossier.corePolarity.integrationPath);

  addChapterTitle('02', 'Lal Kitab 12-House & Karmic Architecture');
  addParagraph(null, dossier.lalKitabDeepDive.summary);
  addParagraph('Varshaphal Annual Focus', dossier.lalKitabDeepDive.varshaphalAnalysis);
  for (const h of dossier.lalKitabDeepDive.houseHighlights) {
    addParagraph(
      `House ${h.house} · ${h.title} (${h.planetsInvolved})`,
      `${h.psychologicalPattern} Balance Shift: ${h.practicalShift}`
    );
  }
  for (const k of dossier.lalKitabDeepDive.karmicPatterns) {
    addParagraph(k.patternName, `${k.rootDynamic} Conscious Rewiring: ${k.consciousRewiring}`);
  }

  addChapterTitle('03', 'Bhrigu Nandi Nadi Planetary Chains & Trines');
  addParagraph(null, dossier.bnnDeepDive.summary);
  addParagraph('Jeeva (Jupiter) Chain', dossier.bnnDeepDive.jeevaChainAnalysis);
  addParagraph('Karma (Saturn) Chain', dossier.bnnDeepDive.karmaChainAnalysis);
  addParagraph('Directional Trine Momentum', dossier.bnnDeepDive.directionalTrineAnalysis);
  for (const pi of dossier.bnnDeepDive.planetaryInteractions) {
    addParagraph(pi.chain, `${pi.meaning} Life Impact: ${pi.lifeImpact}`);
  }

  addChapterTitle('04', 'Classical Numerology (Lo Shu · Chaldean · Pythagorean)');
  addParagraph(null, dossier.numerologyDeepDive.summary);
  addParagraph('Driver & Conductor Synergy', dossier.numerologyDeepDive.driverConductorSynergy);
  addParagraph('Chaldean & Pythagorean Name Vibrations', dossier.numerologyDeepDive.nameVibrations);
  addParagraph('Repeated Energies Channeling', dossier.numerologyDeepDive.repeatedEnergiesGuidance);
  for (const m of dossier.numerologyDeepDive.missingNumbersGuidance) {
    addParagraph(`Number ${m.number} Lesson`, `${m.lifeLesson} Habit: ${m.cultivationHabit}`);
  }

  addChapterTitle('05', 'Career, Craft & Financial Psychology');
  addParagraph('Vocational Direction', dossier.careerAndWealth.vocationalDirection);
  addBullets('Ideal Work Environments', dossier.careerAndWealth.idealWorkEnvironments);
  addBullets('Work Blind Spots to Watch', dossier.careerAndWealth.blindSpotsAtWork);
  addParagraph('Financial Psychology', dossier.careerAndWealth.financialPsychology);
  addParagraph('90-Day Strategic Focus', dossier.careerAndWealth.ninetyDayStrategy);

  addChapterTitle('06', 'Relationships, Attachment & Emotional Patterns');
  addParagraph('Emotional Blueprint', dossier.relationshipsAndEmotion.emotionalBlueprint);
  addParagraph('Attachment Insight', dossier.relationshipsAndEmotion.attachmentStyleInsight);
  addParagraph('Communication Patterns', dossier.relationshipsAndEmotion.communicationPatterns);
  addBullets('Recurring Triggers', dossier.relationshipsAndEmotion.recurringTriggers);
  addBullets('Relational Harmony Practices', dossier.relationshipsAndEmotion.harmonyPractices);

  addChapterTitle('07', '12-Month & Multi-Year Cycle Roadmap');
  addParagraph('Current Personal Year Deep Dive', dossier.cycleRoadmap.currentPersonalYearDeepDive);
  for (const q of dossier.cycleRoadmap.quarterlyPhases) {
    addParagraph(`${q.quarter} · ${q.theme}`, `${q.focusActions} Mindful Pace: ${q.caution}`);
  }
  addParagraph('3-Year Horizon', dossier.cycleRoadmap.threeYearOutlook);

  addChapterTitle('08', 'Personalized Grounded Remedy & Habit Protocol');
  addParagraph('Guiding Philosophy', dossier.remedyProtocol.philosophyNote);
  for (const h of dossier.remedyProtocol.dailyHabits) {
    addParagraph(
      `${h.title} (${h.cadence} · ${h.systemBasis})`,
      `${h.practice} Rationale: ${h.rationale}`
    );
  }
  addBullets('Guided Journal Prompts', dossier.remedyProtocol.reflectionPrompts);

  const safeSlug = chart.input.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'seeker';
  doc.save(`SutraAI-Full-Analysis-${safeSlug}.pdf`);
}

export function exportPatternReportPdf(chart: AncientPatternChart, report: AiReportData) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      doc.setFillColor(10, 10, 18);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      y = 54;
    }
  };

  // Obsidian cosmic background for Page 1
  doc.setFillColor(10, 10, 18);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header
  doc.setTextColor(212, 175, 55);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text('SutraAI', margin, y);

  doc.setTextColor(170, 168, 186);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('ANCIENT WISDOM. AI INTELLIGENCE. HUMAN CLARITY.', pageWidth - margin, y, {
    align: 'right',
  });

  y += 14;
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 28;

  // Report Title
  const tierNames: Record<ReportTier, string> = {
    free: 'Foundational Pattern Intelligence Report',
    level1: 'Level 1 · AI Numerology Intelligence (Lo Shu · Chaldean · Pythagorean)',
    level2: 'Level 2 · Advanced Lal Kitab Intelligence Report',
    level3: 'Level 3 · Bhrigu Nandi Nadi Directional Intelligence Report',
  };

  doc.setTextColor(212, 175, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(tierNames[report.tier].toUpperCase(), margin, y);
  y += 22;

  doc.setTextColor(244, 241, 234);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(report.headline, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 26 + 8;

  // Subject Metadata
  doc.setTextColor(186, 183, 198);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metaLine = [
    `Name: ${chart.input.fullName}`,
    `DOB: ${chart.input.birthDate}`,
    chart.input.birthTime ? `Time: ${chart.input.birthTime}` : null,
    chart.input.birthPlace ? `Place: ${chart.input.birthPlace}` : null,
  ]
    .filter(Boolean)
    .join('   |   ');
  doc.text(metaLine, margin, y);
  y += 16;

  const coreLine = `Driver: ${chart.numerology.driverNumber}  ·  Conductor: ${chart.numerology.conductorNumber}  ·  Personal Year: ${chart.numerology.personalYear}  ·  Lal Kitab Focus: House ${chart.lalKitab.focusHouse}  ·  Nadi Axis: ${chart.bnn.dominantTrine.direction}`;
  doc.text(coreLine, margin, y);
  y += 26;

  const addSection = (heading: string, body: string) => {
    ensureSpace(70);
    doc.setTextColor(212, 175, 55);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(heading, margin, y);
    y += 16;

    doc.setTextColor(228, 225, 236);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(body, maxWidth);
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 14;
    }
    y += 14;
  };

  const addBulletSection = (heading: string, items: string[]) => {
    ensureSpace(70);
    doc.setTextColor(212, 175, 55);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(heading, margin, y);
    y += 16;

    doc.setTextColor(228, 225, 236);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const item of items) {
      const lines = doc.splitTextToSize(`•  ${item}`, maxWidth - 8);
      ensureSpace(lines.length * 14 + 6);
      doc.text(lines, margin + 4, y);
      y += lines.length * 14 + 4;
    }
    y += 12;
  };

  addSection('Executive Pattern Synthesis', report.executiveSummary);
  addSection('Personality Architecture', report.personalityOverview);
  addSection('Emotional Tendencies', report.emotionalTendencies);
  addSection('Current Life Cycle', report.currentLifePhase);
  addSection('Career & Craft Direction', report.careerDirection);
  addSection('Relationship Dynamics', report.relationshipDynamics);
  addBulletSection('Core Strengths', report.strengths);
  addBulletSection('Imbalance Tendencies to Observe', report.imbalanceAreas);
  addBulletSection('Practical Remedies & Grounded Balance Actions', report.practicalActions);

  if (report.deepSystemNotes?.length) {
    for (const note of report.deepSystemNotes) {
      addBulletSection(note.title, note.points);
    }
  }

  addSection('Guided Self-Reflection', report.selfReflection);

  // Subtle non-fatalistic footer note
  ensureSpace(40);
  doc.setDrawColor(60, 58, 82);
  doc.line(margin, pageHeight - 40, pageWidth - margin, pageHeight - 40);
  doc.setTextColor(135, 132, 152);
  doc.setFontSize(8);
  doc.text(
    'SutraAI provides reflective pattern intelligence for self-awareness and practical clarity, never fatalistic predictions.',
    margin,
    pageHeight - 26
  );

  const safeSlug = chart.input.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'seeker';
  doc.save(`SutraAI-${report.tier}-${safeSlug}.pdf`);
}
