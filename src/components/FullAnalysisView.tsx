import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  MessageSquare,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { AncientPatternChart } from '../lib/ancientEngine';
import { exportFullDossierPdf, FullAnalysisDossier } from '../lib/pdfReport';
import { AiErrorBanner, UiAiError } from './AiErrorBanner';

interface FullAnalysisViewProps {
  chart: AncientPatternChart;
  dossier: FullAnalysisDossier | null;
  loading: boolean;
  errorMsg: UiAiError | null;
  isSaving: boolean;
  isSaved: boolean;
  onGenerate: (forceRefresh?: boolean) => void;
  onSaveDossier: (dossier: FullAnalysisDossier) => void;
  onDiscussInMentor: (prompt: string) => void;
}

const CHAPTERS = [
  { id: 'ch-01', num: '01', label: 'Core Archetype & Polarity' },
  { id: 'ch-02', num: '02', label: 'Lal Kitab Houses & Karma' },
  { id: 'ch-03', num: '03', label: 'Bhrigu Nandi Nadi Chains' },
  { id: 'ch-04', num: '04', label: 'Numerology & Lo Shu Grid' },
  { id: 'ch-05', num: '05', label: 'Career & Financial Psychology' },
  { id: 'ch-06', num: '06', label: 'Relationships & Emotion' },
  { id: 'ch-07', num: '07', label: '12-Month & 3-Year Roadmap' },
  { id: 'ch-08', num: '08', label: '30-Day Remedy Protocol' },
];

export const FullAnalysisView: React.FC<FullAnalysisViewProps> = ({
  chart,
  dossier,
  loading,
  errorMsg,
  isSaving,
  isSaved,
  onGenerate,
  onSaveDossier,
  onDiscussInMentor,
}) => {
  const [activeChapter, setActiveChapter] = useState<string>('ch-01');

  const scrollToChapter = (id: string) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl bg-[#0C0C16] border border-white/10 p-8 sm:p-12 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2.5 text-xs text-[#D4AF37]">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Deep Synthesis in Progress</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
            Synthesizing Your Complete 8-Chapter Dossier
          </h3>
          <p className="text-sm text-[#B8B4C4] leading-relaxed">
            Mapping {chart.input.fullName}’s 12 Lal Kitab houses, Bhrigu Nandi Nadi planetary chains, Lo Shu missing numbers, quarterly timing windows, and practical remedy protocol.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-pulse">
          {CHAPTERS.map((ch) => (
            <div
              key={ch.id}
              className="p-4 rounded-lg bg-[#080811] border border-white/8 space-y-2"
            >
              <div className="text-xs font-mono-tabular text-[#D4AF37]">{ch.num}</div>
              <div className="text-xs text-[#C8C4D4]">{ch.label}</div>
              <div className="h-1.5 bg-white/10 rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (errorMsg && !dossier) {
    return (
      <AiErrorBanner
        error={errorMsg}
        onRetry={() => onGenerate(false)}
        retryLabel="Retry Full Analysis"
      />
    );
  }

  if (!dossier) {
    return (
      <div className="rounded-xl bg-[#0C0C16] border border-white/10 p-8 sm:p-10 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-[#D4AF37]">8-Chapter Exhaustive Pattern Dossier</div>
          <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
            Generate Full Details Analysis for {chart.input.fullName}
          </h3>
          <p className="text-sm text-[#B8B4C4] leading-relaxed">
            Run a deep multi-system synthesis covering every active Lal Kitab house, Bhrigu Nandi Nadi planetary chain, Lo Shu Grid lesson, career & financial psychology, relationship attachment patterns, Q1–Q4 timing roadmap, and a grounded 30-day remedy protocol.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#C8C4D4]">
          {CHAPTERS.map((ch) => (
            <div key={ch.id} className="py-2.5 px-3 rounded-lg bg-[#080811] border border-white/8">
              <span className="text-[#D4AF37] font-mono-tabular mr-2">{ch.num}.</span>
              <span>{ch.label}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onGenerate(false)}
          className="px-6 py-3 rounded-lg bg-[#D4AF37] text-[#06060C] text-sm font-semibold hover:bg-[#E5C158] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          <span>Generate Full 8-Chapter Analysis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dossier Cover Header */}
      <div className="p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-[#D4AF37]/30 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs text-[#D4AF37]">
              Complete 8-Chapter Pattern Dossier · {chart.input.fullName}
            </div>
            <h3 className="text-3xl sm:text-4xl font-display text-[#F4F1EA] text-balance">
              {dossier.dossierTitle}
            </h3>
            <p className="text-base text-[#C8C4D4] leading-relaxed">{dossier.archetypeSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onGenerate(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#C8C4D4] hover:text-[#F4F1EA] hover:border-white/25 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
            <button
              type="button"
              onClick={() => onSaveDossier(dossier)}
              disabled={isSaving || isSaved}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#F4F1EA] hover:border-[#D4AF37]/50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
            >
              {isSaved ? (
                <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              <span>{isSaved ? 'Saved to Dashboard' : isSaving ? 'Saving...' : 'Save Dossier'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportFullDossierPdf(chart, dossier)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Full PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Sticky Chapter Rail + 8 Editorial Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chapter Index Rail */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-2">
          <div className="text-xs text-[#9E9AA8] px-2 pb-1">Chapters</div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToChapter(ch.id)}
                className={`text-left px-3 py-2 rounded-lg text-xs transition-colors whitespace-nowrap lg:whitespace-normal flex items-center gap-2 shrink-0 ${
                  activeChapter === ch.id
                    ? 'bg-[#D4AF37]/15 text-[#F4F1EA] font-medium'
                    : 'text-[#9E9AA8] hover:text-[#F4F1EA] hover:bg-white/[0.03]'
                }`}
              >
                <span className="font-mono-tabular text-[#D4AF37]">{ch.num}</span>
                <span>{ch.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Chapters Body */}
        <div className="lg:col-span-9 space-y-12">
          {/* CHAPTER 01: Core Archetype & Polarity */}
          <article id="ch-01" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 01</div>
                <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                  Core Archetype & Psychological Blueprint
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInMentor(
                    `Help me reflect deeper on my core polarity in Chapter 01 (${dossier.dossierTitle}): turning my growth edge into steady alignment.`
                  )
                }
                className="text-xs text-[#B8B4C4] hover:text-[#D4AF37] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss</span>
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed whitespace-pre-line">
              {dossier.executiveOverview}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2">
                <div className="text-xs text-[#D4AF37]">Natural Gift</div>
                <p className="text-sm text-[#D4D0DE] leading-relaxed">{dossier.corePolarity.gift}</p>
              </div>
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2">
                <div className="text-xs text-[#A690FF]">Shadow Tendency</div>
                <p className="text-sm text-[#D4D0DE] leading-relaxed">
                  {dossier.corePolarity.shadow}
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-[#D4AF37]/30 space-y-2">
                <div className="text-xs text-[#D4AF37]">Integration Path</div>
                <p className="text-sm text-[#E4E0EC] leading-relaxed">
                  {dossier.corePolarity.integrationPath}
                </p>
              </div>
            </div>
          </article>

          {/* CHAPTER 02: Lal Kitab 12-House & Karmic Architecture */}
          <article id="ch-02" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 02</div>
                <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                  Lal Kitab Houses & Karmic Architecture
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInMentor(
                    `Let's unpack my Lal Kitab Chapter 02 analysis around House ${chart.lalKitab.focusHouse} and my Varshaphal House ${chart.lalKitab.varshaphalHouse}.`
                  )
                }
                className="text-xs text-[#B8B4C4] hover:text-[#D4AF37] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss</span>
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.lalKitabDeepDive.summary}
            </p>

            <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-1.5">
              <div className="text-xs text-[#D4AF37]">
                Varshaphal Annual Focus · Age {chart.age} (House {chart.lalKitab.varshaphalHouse})
              </div>
              <p className="text-sm text-[#D4D0DE] leading-relaxed">
                {dossier.lalKitabDeepDive.varshaphalAnalysis}
              </p>
            </div>

            <div className="space-y-4">
              <div className="text-xs text-[#9E9AA8]">Active House Breakdown</div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {dossier.lalKitabDeepDive.houseHighlights.map((h, i) => (
                  <div key={i} className="py-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular text-[#D4AF37]">House {h.house}</span>
                      <span aria-hidden="true" className="text-[#6C6880]">·</span>
                      <span className="text-[#F4F1EA] font-medium">{h.title}</span>
                      <span aria-hidden="true" className="text-[#6C6880]">·</span>
                      <span className="text-[#A690FF]">{h.planetsInvolved}</span>
                    </div>
                    <p className="text-sm text-[#C8C4D4] leading-relaxed">
                      {h.psychologicalPattern}
                    </p>
                    <p className="text-xs text-[#E4E0EC] leading-relaxed">
                      <span className="text-[#D4AF37] mr-1.5">Practical Shift:</span>
                      {h.practicalShift}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {dossier.lalKitabDeepDive.karmicPatterns.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="text-xs text-[#9E9AA8]">Karmic Loops & Conscious Rewiring</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {dossier.lalKitabDeepDive.karmicPatterns.map((kp, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2"
                    >
                      <h5 className="text-lg font-display text-[#F4F1EA]">{kp.patternName}</h5>
                      <p className="text-xs text-[#B8B4C4] leading-relaxed">{kp.rootDynamic}</p>
                      <div className="pt-2 border-t border-white/8 text-xs text-[#E4E0EC] leading-relaxed">
                        <span className="text-[#D4AF37] block mb-0.5">Conscious Rewiring</span>
                        {kp.consciousRewiring}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* CHAPTER 03: Bhrigu Nandi Nadi Planetary Chains */}
          <article id="ch-03" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-[#A690FF]">Chapter 03</div>
                <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                  Bhrigu Nandi Nadi Planetary Chains & Directional Trines
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInMentor(
                    `Explain how my Bhrigu Nandi Nadi Jeeva chain (${chart.bnn.jeevaChain}) and Karma chain (${chart.bnn.karmaChain}) interact in my day-to-day choices.`
                  )
                }
                className="text-xs text-[#B8B4C4] hover:text-[#D4AF37] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss</span>
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.bnnDeepDive.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2">
                <div className="text-xs text-[#D4AF37]">
                  Jeeva (Jupiter) Chain · {chart.bnn.jeevaChain}
                </div>
                <p className="text-sm text-[#D4D0DE] leading-relaxed">
                  {dossier.bnnDeepDive.jeevaChainAnalysis}
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2">
                <div className="text-xs text-[#A690FF]">
                  Karma (Saturn) Chain · {chart.bnn.karmaChain}
                </div>
                <p className="text-sm text-[#D4D0DE] leading-relaxed">
                  {dossier.bnnDeepDive.karmaChainAnalysis}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#9E9AA8]">
                Dominant Directional Axis ({chart.bnn.dominantTrine.direction} ·{' '}
                {chart.bnn.dominantTrine.trineName})
              </div>
              <p className="text-sm text-[#C8C4D4] leading-relaxed">
                {dossier.bnnDeepDive.directionalTrineAnalysis}
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {dossier.bnnDeepDive.planetaryInteractions.map((pi, i) => (
                <div key={i} className="py-4 space-y-1.5">
                  <div className="text-sm font-medium text-[#D4AF37]">{pi.chain}</div>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">{pi.meaning}</p>
                  <p className="text-xs text-[#E4E0EC] leading-relaxed">
                    <span className="text-[#A690FF] mr-1.5">Lived Pattern:</span>
                    {pi.lifeImpact}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* CHAPTER 04: Classical Numerology & Lo Shu Grid */}
          <article id="ch-04" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div>
              <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 04</div>
              <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                Numerology Intelligence (Lo Shu · Chaldean · Pythagorean)
              </h4>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.numerologyDeepDive.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <div className="text-xs text-[#D4AF37]">
                  Driver {chart.numerology.driverNumber} & Conductor{' '}
                  {chart.numerology.conductorNumber} Synergy
                </div>
                <p className="text-sm text-[#C8C4D4] leading-relaxed">
                  {dossier.numerologyDeepDive.driverConductorSynergy}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs text-[#D4AF37]">
                  Name Vibrations (Chaldean {chart.numerology.chaldeanCompound}/
                  {chart.numerology.chaldeanSingle} · Pythagorean{' '}
                  {chart.numerology.pythagoreanExpression})
                </div>
                <p className="text-sm text-[#C8C4D4] leading-relaxed">
                  {dossier.numerologyDeepDive.nameVibrations}
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-1.5">
              <div className="text-xs text-[#A690FF]">Repeated Energies Channeling</div>
              <p className="text-sm text-[#D4D0DE] leading-relaxed">
                {dossier.numerologyDeepDive.repeatedEnergiesGuidance}
              </p>
            </div>

            {dossier.numerologyDeepDive.missingNumbersGuidance.length > 0 && (
              <div className="space-y-3">
                <div className="text-xs text-[#9E9AA8]">
                  Lo Shu Grid Growth Invitations (Missing / Key Numbers)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dossier.numerologyDeepDive.missingNumbersGuidance.map((mn, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2"
                    >
                      <div className="text-xs font-mono-tabular text-[#D4AF37]">
                        Number {mn.number}
                      </div>
                      <p className="text-sm text-[#D4D0DE] leading-relaxed">{mn.lifeLesson}</p>
                      <p className="text-xs text-[#B8B4C4] pt-2 border-t border-white/8 leading-relaxed">
                        <span className="text-[#D4AF37] mr-1">Cultivation Habit:</span>
                        {mn.cultivationHabit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* CHAPTER 05: Career, Craft & Financial Psychology */}
          <article id="ch-05" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 05</div>
                <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                  Career Direction & Financial Psychology
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiscussInMentor(
                    `Walk me through practical next steps for my 90-day career strategy from Chapter 05.`
                  )
                }
                className="text-xs text-[#B8B4C4] hover:text-[#D4AF37] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss</span>
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.careerAndWealth.vocationalDirection}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3">
                <div className="text-xs text-[#D4AF37]">Environments Where You Thrive</div>
                <ul className="space-y-2 text-sm text-[#D4D0DE]">
                  {dossier.careerAndWealth.idealWorkEnvironments.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      — {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3">
                <div className="text-xs text-[#A690FF]">Work Blind Spots to Observe</div>
                <ul className="space-y-2 text-sm text-[#D4D0DE]">
                  {dossier.careerAndWealth.blindSpotsAtWork.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      — {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <div className="text-xs text-[#9E9AA8]">Financial Psychology</div>
                <p className="text-sm text-[#C8C4D4] leading-relaxed">
                  {dossier.careerAndWealth.financialPsychology}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs text-[#D4AF37]">90-Day Strategic Focus</div>
                <p className="text-sm text-[#E4E0EC] leading-relaxed">
                  {dossier.careerAndWealth.ninetyDayStrategy}
                </p>
              </div>
            </div>
          </article>

          {/* CHAPTER 06: Relationships & Emotional Blueprint */}
          <article id="ch-06" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div>
              <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 06</div>
              <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                Relationships, Attachment & Emotional Patterns
              </h4>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.relationshipsAndEmotion.emotionalBlueprint}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <div className="text-xs text-[#D4AF37]">Attachment Rhythm</div>
                <p className="text-sm text-[#C8C4D4] leading-relaxed">
                  {dossier.relationshipsAndEmotion.attachmentStyleInsight}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs text-[#D4AF37]">Communication & Conflict Pattern</div>
                <p className="text-sm text-[#C8C4D4] leading-relaxed">
                  {dossier.relationshipsAndEmotion.communicationPatterns}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3">
                <div className="text-xs text-[#A690FF]">Recurring Emotional Triggers</div>
                <ul className="space-y-2 text-sm text-[#D4D0DE]">
                  {dossier.relationshipsAndEmotion.recurringTriggers.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      — {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3">
                <div className="text-xs text-[#D4AF37]">Relational Harmony Practices</div>
                <ul className="space-y-2 text-sm text-[#D4D0DE]">
                  {dossier.relationshipsAndEmotion.harmonyPractices.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      — {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* CHAPTER 07: 12-Month & Multi-Year Cycle Roadmap */}
          <article id="ch-07" className="scroll-mt-24 space-y-6 border-b border-white/10 pb-10">
            <div>
              <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 07</div>
              <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                12-Month Quarterly Timing & 3-Year Horizon
              </h4>
            </div>

            <p className="text-sm sm:text-base text-[#D8D4E2] leading-relaxed">
              {dossier.cycleRoadmap.currentPersonalYearDeepDive}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dossier.cycleRoadmap.quarterlyPhases.map((q, i) => (
                <div
                  key={i}
                  className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular text-[#D4AF37]">{q.quarter}</span>
                    <span className="text-[#F4F1EA] font-medium">{q.theme}</span>
                  </div>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">{q.focusActions}</p>
                  <div className="pt-2 border-t border-white/8 text-xs text-[#9E9AA8] leading-relaxed">
                    <span className="text-[#A690FF] mr-1">Mindful Pacing:</span>
                    {q.caution}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-1.5">
              <div className="text-xs text-[#D4AF37]">3-Year Trajectory</div>
              <p className="text-sm text-[#D4D0DE] leading-relaxed">
                {dossier.cycleRoadmap.threeYearOutlook}
              </p>
            </div>
          </article>

          {/* CHAPTER 08: Personalized Grounded Remedy & Habit Protocol */}
          <article id="ch-08" className="scroll-mt-24 space-y-6">
            <div>
              <div className="text-xs font-mono-tabular text-[#D4AF37]">Chapter 08</div>
              <h4 className="text-2xl sm:text-3xl font-display text-[#F4F1EA] mt-1">
                Personalized 30-Day Grounded Remedy & Habit Protocol
              </h4>
            </div>

            <p className="text-sm text-[#B8B4C4] leading-relaxed">
              {dossier.remedyProtocol.philosophyNote}
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0C0C16]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[#9E9AA8]">
                    <th className="py-3.5 px-4 font-medium">Practice</th>
                    <th className="py-3.5 px-4 font-medium">Cadence</th>
                    <th className="py-3.5 px-4 font-medium">System Anchor</th>
                    <th className="py-3.5 px-4 font-medium">Psychological Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {dossier.remedyProtocol.dailyHabits.map((habit, i) => (
                    <tr key={i} className="align-top hover:bg-white/[0.02]">
                      <td className="py-4 px-4">
                        <div className="text-sm font-medium text-[#F4F1EA]">{habit.title}</div>
                        <p className="text-xs text-[#C8C4D4] mt-1 leading-relaxed">
                          {habit.practice}
                        </p>
                      </td>
                      <td className="py-4 px-4 font-mono-tabular text-[#D4AF37] whitespace-nowrap">
                        {habit.cadence}
                      </td>
                      <td className="py-4 px-4 text-[#A690FF] whitespace-nowrap">
                        {habit.systemBasis}
                      </td>
                      <td className="py-4 px-4 text-[#B8B4C4] leading-relaxed">
                        {habit.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {dossier.remedyProtocol.reflectionPrompts.length > 0 && (
              <div className="p-6 rounded-xl bg-[#0E0E1C] border border-[#D4AF37]/25 space-y-4">
                <div className="text-xs text-[#D4AF37]">Guided Self-Inquiry Journal Prompts</div>
                <ul className="space-y-3 text-sm text-[#F4F1EA]">
                  {dossier.remedyProtocol.reflectionPrompts.map((q, i) => (
                    <li key={i} className="flex items-start justify-between gap-4">
                      <span className="leading-relaxed">
                        <span className="font-mono-tabular text-[#D4AF37] mr-2">0{i + 1}.</span>
                        {q}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDiscussInMentor(q)}
                        className="text-xs text-[#B8B4C4] hover:text-[#D4AF37] whitespace-nowrap shrink-0 mt-0.5"
                      >
                        Reflect with Mentor
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
