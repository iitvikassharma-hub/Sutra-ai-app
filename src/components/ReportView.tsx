import React from 'react';
import {
  Bookmark,
  Check,
  Download,
  MessageSquare,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { AncientPatternChart, ReportTier } from '../lib/ancientEngine';
import { AiReportData, exportPatternReportPdf, FullAnalysisDossier } from '../lib/pdfReport';
import { UiStrings } from '../lib/i18n';
import {
  BhriguNandiTrineWheel,
  LalKitabDiamondChart,
  LoShuGridChart,
} from './SacredCharts';
import { FullAnalysisView } from './FullAnalysisView';
import { AiErrorBanner, UiAiError } from './AiErrorBanner';

export type ReportSubTab = 'insights' | 'full' | 'blueprint' | 'compare';

export interface ComparisonPillar {
  pillar: string;
  lalKitabView: string;
  bnnView: string;
  numerologyView: string;
  unifiedClarity: string;
}

interface ReportViewProps {
  chart: AncientPatternChart;
  reports: Partial<Record<ReportTier, AiReportData>>;
  activeTier: ReportTier;
  activeSubTab: ReportSubTab;
  unlockedTiers: ReportTier[];
  loadingTier: ReportTier | null;
  errorMsg: UiAiError | null;
  isSaving: boolean;
  isSaved: boolean;
  comparisonPillars: ComparisonPillar[] | null;
  loadingCompare: boolean;
  compareError: UiAiError | null;
  fullDossier: FullAnalysisDossier | null;
  loadingFullDossier: boolean;
  fullDossierError: UiAiError | null;
  isFullDossierSaved: boolean;
  t: UiStrings;
  onSelectSubTab: (tab: ReportSubTab) => void;
  onSelectTier: (tier: ReportTier) => void;
  onOpenUnlock: (tier: ReportTier) => void;
  onSaveReport: (report: AiReportData) => void;
  onSaveFullDossier: (dossier: FullAnalysisDossier) => void;
  onOpenMentorWithContext: (prompt: string) => void;
  onRunComparison: (forceRefresh?: boolean) => void;
  onRunFullAnalysis: (forceRefresh?: boolean) => void;
  onRegenerateTier: (tier: ReportTier, forceRefresh?: boolean) => void;
}

const TIER_TABS: { id: ReportTier; label: string; systemLabel: string }[] = [
  { id: 'free', label: 'Free Overview', systemLabel: 'Foundational Synthesis' },
  { id: 'level1', label: 'Level 1 · Numerology', systemLabel: 'Lo Shu · Chaldean · Pythagorean' },
  { id: 'level2', label: 'Level 2 · Lal Kitab', systemLabel: '12-House Karmic Architecture' },
  { id: 'level3', label: 'Level 3 · Bhrigu Nandi', systemLabel: 'Planetary Chains & Trines' },
];

export const ReportView: React.FC<ReportViewProps> = ({
  chart,
  reports,
  activeTier,
  activeSubTab,
  unlockedTiers,
  loadingTier,
  errorMsg,
  isSaving,
  isSaved,
  comparisonPillars,
  loadingCompare,
  compareError,
  fullDossier,
  loadingFullDossier,
  fullDossierError,
  isFullDossierSaved,
  t,
  onSelectSubTab,
  onSelectTier,
  onOpenUnlock,
  onSaveReport,
  onSaveFullDossier,
  onOpenMentorWithContext,
  onRunComparison,
  onRunFullAnalysis,
  onRegenerateTier,
}) => {
  const activeReport = reports[activeTier];
  const isUnlocked = unlockedTiers.includes(activeTier);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Tier Selector Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF37]">
            <span>{chart.input.fullName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{chart.input.birthDate}</span>
            {chart.input.birthTime && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{chart.input.birthTime}</span>
              </>
            )}
            {chart.input.birthPlace && (
              <>
                <span aria-hidden="true">·</span>
                <span>{chart.input.birthPlace}</span>
              </>
            )}
          </div>
          <h2 className="text-3xl sm:text-4xl font-display text-[#F4F1EA] text-balance">
            {activeReport ? activeReport.headline : t.freeReportTitle}
          </h2>
        </div>

        {/* Tier segmented navigation */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0D0D18] border border-white/10">
          {TIER_TABS.map((tab) => {
            const tabUnlocked = unlockedTiers.includes(tab.id);
            const isActive = activeTier === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => (tabUnlocked ? onSelectTier(tab.id) : onOpenUnlock(tab.id))}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#D4AF37] text-[#06060C]'
                    : 'text-[#B8B4C4] hover:text-[#F4F1EA] hover:bg-white/5'
                }`}
              >
                {!tabUnlocked && <Lock className="w-3 h-3 opacity-75" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Deterministic Core Pattern Metrics Strip (Tabular Numerals) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 border-b border-white/10 pb-8">
        <div>
          <div className="text-xs text-[#9E9AA8]">Driver / Conductor</div>
          <div className="text-2xl font-mono-tabular text-[#F4F1EA] mt-1">
            {chart.numerology.driverNumber} / {chart.numerology.conductorNumber}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#9E9AA8]">Personal Year (2026)</div>
          <div className="text-2xl font-mono-tabular text-[#D4AF37] mt-1">
            Year {chart.numerology.personalYear}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#9E9AA8]">Lal Kitab Focus</div>
          <div className="text-2xl font-mono-tabular text-[#F4F1EA] mt-1">
            House {chart.lalKitab.focusHouse}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#9E9AA8]">Varshaphal Cycle</div>
          <div className="text-2xl font-mono-tabular text-[#F4F1EA] mt-1">
            House {chart.lalKitab.varshaphalHouse}
          </div>
        </div>
        <div className="col-span-2 md:col-span-1">
          <div className="text-xs text-[#9E9AA8]">BNN Primary Axis</div>
          <div className="text-xl font-display text-[#F4F1EA] mt-1.5">
            {chart.bnn.dominantTrine.direction} · {chart.bnn.dominantTrine.trineName.split(' ')[0]}
          </div>
        </div>
      </div>

      {/* Sub-view switcher + Report actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D0D18] border border-white/10 self-start">
          <button
            type="button"
            onClick={() => onSelectSubTab('insights')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubTab === 'insights'
                ? 'bg-white/10 text-[#F4F1EA]'
                : 'text-[#9E9AA8] hover:text-[#F4F1EA]'
            }`}
          >
            AI Intelligence Report
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectSubTab('full');
              if (!fullDossier && !loadingFullDossier) {
                onRunFullAnalysis();
              }
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubTab === 'full'
                ? 'bg-[#D4AF37] text-[#06060C]'
                : 'text-[#D4AF37] hover:bg-[#D4AF37]/10'
            }`}
          >
            Full Details Analysis
          </button>
          <button
            type="button"
            onClick={() => onSelectSubTab('blueprint')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubTab === 'blueprint'
                ? 'bg-white/10 text-[#F4F1EA]'
                : 'text-[#9E9AA8] hover:text-[#F4F1EA]'
            }`}
          >
            Interactive Ancient Charts
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectSubTab('compare');
              if (!comparisonPillars && !loadingCompare) {
                onRunComparison();
              }
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubTab === 'compare'
                ? 'bg-white/10 text-[#F4F1EA]'
                : 'text-[#9E9AA8] hover:text-[#F4F1EA]'
            }`}
          >
            Multi-System Comparison
          </button>
        </div>

        {activeSubTab === 'insights' && activeReport && isUnlocked && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onRegenerateTier(activeTier, true)}
              disabled={loadingTier === activeTier}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#C8C4D4] hover:text-[#F4F1EA] hover:border-white/25 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTier === activeTier ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => onSaveReport(activeReport)}
              disabled={isSaving || isSaved}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#F4F1EA] hover:border-[#D4AF37]/50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isSaved ? <Check className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{isSaved ? t.savedLabel : isSaving ? 'Saving...' : t.saveToHistory}</span>
            </button>
            <button
              type="button"
              onClick={() => exportPatternReportPdf(chart, activeReport)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadPdf}</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab-scoped Error banner for AI Intelligence Report */}
      {errorMsg && activeSubTab === 'insights' && (
        <AiErrorBanner
          error={errorMsg}
          onRetry={() => onRegenerateTier(activeTier, false)}
          retryLabel="Try Again"
        />
      )}

      {/* SUBTAB 1: AI INTELLIGENCE REPORT */}
      {activeSubTab === 'insights' && (
        <div className="space-y-10">
          {loadingTier === activeTier ? (
            <div className="rounded-xl bg-[#0D0D18] border border-white/10 p-10 space-y-6">
              <div className="flex items-center gap-3 text-sm text-[#D4AF37]">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t.generatingLabel}</span>
              </div>
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/8 rounded w-full" />
                <div className="h-4 bg-white/8 rounded w-5/6" />
              </div>
            </div>
          ) : activeReport ? (
            <>
              {/* Executive Synthesis */}
              <div className="p-6 sm:p-8 rounded-xl bg-[#0D0D18] border border-white/10 space-y-4">
                <div className="text-xs text-[#D4AF37]">
                  AI Pattern Summary · {TIER_TABS.find((tb) => tb.id === activeTier)?.systemLabel}
                </div>
                <p className="text-lg sm:text-xl font-display text-[#F4F1EA] leading-relaxed">
                  {activeReport.executiveSummary}
                </p>
              </div>

              {/* 5 Core Psychological & Directional Dimensions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2 border-t border-white/10 pt-5">
                  <div className="text-xs text-[#9E9AA8]">01. Personality Overview</div>
                  <h3 className="text-xl font-display text-[#F4F1EA]">Core Behavioral Architecture</h3>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">
                    {activeReport.personalityOverview}
                  </p>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-5">
                  <div className="text-xs text-[#9E9AA8]">02. Emotional Tendencies</div>
                  <h3 className="text-xl font-display text-[#F4F1EA]">Inner Processing & Stress Loops</h3>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">
                    {activeReport.emotionalTendencies}
                  </p>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-5">
                  <div className="text-xs text-[#9E9AA8]">03. Current Life Phase</div>
                  <h3 className="text-xl font-display text-[#F4F1EA]">
                    Personal Year {chart.numerology.personalYear} & Active Cycle
                  </h3>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">
                    {activeReport.currentLifePhase}
                  </p>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-5">
                  <div className="text-xs text-[#9E9AA8]">04. Career Direction</div>
                  <h3 className="text-xl font-display text-[#F4F1EA]">Vocation & Craft Alignment</h3>
                  <p className="text-sm text-[#C8C4D4] leading-relaxed">
                    {activeReport.careerDirection}
                  </p>
                </div>
              </div>

              {/* Relationship Dynamics Full Width */}
              <div className="border-t border-white/10 pt-6 space-y-2">
                <div className="text-xs text-[#9E9AA8]">05. Relationship Pattern Analysis</div>
                <h3 className="text-2xl font-display text-[#F4F1EA]">
                  Connection Rhythms & Mutual Balance
                </h3>
                <p className="text-sm text-[#C8C4D4] leading-relaxed max-w-4xl">
                  {activeReport.relationshipDynamics}
                </p>
              </div>

              {/* Strengths, Imbalance Areas & Practical Remedies */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-[#0D0D18] border border-white/10 space-y-4">
                  <h4 className="text-lg font-display text-[#F4F1EA]">Core Strengths</h4>
                  <ul className="space-y-3 text-sm text-[#C8C4D4]">
                    {activeReport.strengths.map((item, idx) => (
                      <li key={idx} className="leading-relaxed flex gap-2.5">
                        <span className="text-[#D4AF37] font-mono-tabular text-xs mt-1">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-xl bg-[#0D0D18] border border-white/10 space-y-4">
                  <h4 className="text-lg font-display text-[#F4F1EA]">Imbalance Areas to Observe</h4>
                  <ul className="space-y-3 text-sm text-[#C8C4D4]">
                    {activeReport.imbalanceAreas.map((item, idx) => (
                      <li key={idx} className="leading-relaxed flex gap-2.5">
                        <span className="text-[#A690FF] font-mono-tabular text-xs mt-1">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-xl bg-[#0D0D18] border border-[#D4AF37]/30 space-y-4">
                  <h4 className="text-lg font-display text-[#D4AF37]">
                    Practical Remedies & Balance Actions
                  </h4>
                  <ul className="space-y-3 text-sm text-[#E4E0EC]">
                    {activeReport.practicalActions.map((item, idx) => (
                      <li key={idx} className="leading-relaxed flex gap-2.5">
                        <span className="text-[#D4AF37] font-mono-tabular text-xs mt-1">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Tier-Specific Deep System Modules */}
              {activeReport.deepSystemNotes && activeReport.deepSystemNotes.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeReport.deepSystemNotes.map((sec, i) => (
                    <div
                      key={i}
                      className="p-6 rounded-xl bg-[#0B0B15] border border-white/10 space-y-3"
                    >
                      <div className="text-xs text-[#D4AF37]">Deep System Intelligence</div>
                      <h4 className="text-xl font-display text-[#F4F1EA]">{sec.title}</h4>
                      <ul className="space-y-2.5 text-sm text-[#C8C4D4]">
                        {sec.points.map((pt, j) => (
                          <li key={j} className="leading-relaxed">
                            — {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Embedded Interactive Chart for Premium Tiers */}
              {activeTier === 'level1' && (
                <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
                  <h3 className="text-2xl font-display text-[#F4F1EA]">
                    Interactive Lo Shu Grid & Name Harmonics
                  </h3>
                  <LoShuGridChart chart={chart} />
                </div>
              )}
              {activeTier === 'level2' && (
                <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
                  <h3 className="text-2xl font-display text-[#F4F1EA]">
                    Interactive Lal Kitab 12-House Kundli
                  </h3>
                  <LalKitabDiamondChart chart={chart} />
                </div>
              )}
              {activeTier === 'level3' && (
                <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
                  <h3 className="text-2xl font-display text-[#F4F1EA]">
                    Interactive Bhrigu Nandi Nadi Trine Compass
                  </h3>
                  <BhriguNandiTrineWheel chart={chart} />
                </div>
              )}

              {/* Self-Reflection Prompt + Mentor Bridge */}
              <div className="p-6 sm:p-8 rounded-xl bg-[#0E0E1C] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs text-[#D4AF37]">Self-Reflection Insight</div>
                  <p className="text-base text-[#F4F1EA] leading-relaxed">
                    “{activeReport.selfReflection}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenMentorWithContext(
                      `Based on my ${activeTier === 'free' ? 'pattern summary' : activeTier} report (${activeReport.headline}), help me explore: ${activeReport.selfReflection}`
                    )
                  }
                  className="px-5 py-2.5 text-sm font-medium rounded-lg border border-[#D4AF37]/50 text-[#F4F1EA] hover:bg-[#D4AF37]/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-center"
                >
                  <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                  <span>Explore with AI Mentor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {/* Expand to Full 8-Chapter Gemini Analysis CTA */}
              <div className="p-6 sm:p-8 rounded-xl bg-[#101020] border border-[#D4AF37]/35 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="text-xs text-[#D4AF37]">Complete 8-Chapter Synthesis</div>
                  <h4 className="text-xl font-display text-[#F4F1EA]">
                    Want the Full Details Analysis across every house, planetary chain, and quarter?
                  </h4>
                  <p className="text-xs text-[#B8B4C4] leading-relaxed">
                    Generate an exhaustive chapter-by-chapter dossier covering Lal Kitab houses, Bhrigu Nandi Nadi interactions, Lo Shu lessons, Q1–Q4 timing, and a 30-day habit protocol.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSubTab('full');
                    if (!fullDossier && !loadingFullDossier) {
                      onRunFullAnalysis();
                    }
                  }}
                  className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-center"
                >
                  <span>Open Full Details Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="p-8 rounded-xl bg-[#0D0D18] border border-white/10 text-center space-y-4">
              <p className="text-sm text-[#B8B4C4]">
                Ready to synthesize your {TIER_TABS.find((x) => x.id === activeTier)?.label} report.
              </p>
              <button
                type="button"
                onClick={() => onRegenerateTier(activeTier)}
                className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors"
              >
                Generate Report
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: FULL DETAILS ANALYSIS (8-CHAPTER GEMINI DOSSIER) */}
      {activeSubTab === 'full' && (
        <FullAnalysisView
          chart={chart}
          dossier={fullDossier}
          loading={loadingFullDossier}
          errorMsg={fullDossierError}
          isSaving={isSaving}
          isSaved={isFullDossierSaved}
          onGenerate={onRunFullAnalysis}
          onSaveDossier={onSaveFullDossier}
          onDiscussInMentor={onOpenMentorWithContext}
        />
      )}

      {/* SUBTAB 3: INTERACTIVE ANCIENT CHARTS */}
      {activeSubTab === 'blueprint' && (
        <div className="space-y-10">
          <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
            <div className="space-y-1">
              <div className="text-xs text-[#D4AF37]">System 01 · Lal Kitab</div>
              <h3 className="text-2xl font-display text-[#F4F1EA]">
                12-House Karmic Balance Architecture
              </h3>
            </div>
            <LalKitabDiamondChart chart={chart} />
          </div>

          <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
            <div className="space-y-1">
              <div className="text-xs text-[#D4AF37]">System 02 · Bhrigu Nandi Nadi</div>
              <h3 className="text-2xl font-display text-[#F4F1EA]">
                Directional Trines & Planetary Chain Flow
              </h3>
            </div>
            <BhriguNandiTrineWheel chart={chart} />
          </div>

          <div className="p-6 sm:p-8 rounded-xl bg-[#0B0B15] border border-white/10 space-y-6">
            <div className="space-y-1">
              <div className="text-xs text-[#D4AF37]">Foundational Numerology</div>
              <h3 className="text-2xl font-display text-[#F4F1EA]">
                Lo Shu Grid, Chaldean & Pythagorean Synthesis
              </h3>
            </div>
            <LoShuGridChart chart={chart} />
          </div>
        </div>
      )}

      {/* SUBTAB 4: MULTI-SYSTEM INTELLIGENCE COMPARISON */}
      {activeSubTab === 'compare' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#D4AF37]">Cross-System Convergence</div>
              <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
                {t.comparisonTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onRunComparison(true)}
              disabled={loadingCompare}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#F4F1EA] hover:border-[#D4AF37]/50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingCompare ? 'animate-spin' : ''}`} />
              <span>{loadingCompare ? 'Comparing...' : 'Refresh Comparison'}</span>
            </button>
          </div>

          {compareError && (
            <AiErrorBanner
              error={compareError}
              onRetry={() => onRunComparison(false)}
              retryLabel="Try Again"
            />
          )}

          {loadingCompare ? (
            <div className="p-8 rounded-xl bg-[#0D0D18] border border-white/10 space-y-4 animate-pulse">
              <div className="h-4 bg-white/10 rounded w-1/3" />
              <div className="h-24 bg-white/6 rounded w-full" />
              <div className="h-24 bg-white/6 rounded w-full" />
            </div>
          ) : comparisonPillars && comparisonPillars.length > 0 ? (
            <div className="space-y-6">
              {comparisonPillars.map((row, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-[#0D0D18] border border-white/10 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h4 className="text-xl font-display text-[#F4F1EA]">
                      0{idx + 1}. {row.pillar}
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#D4AF37]">Lal Kitab Perspective</div>
                      <p className="text-[#C8C4D4] leading-relaxed">{row.lalKitabView}</p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#A690FF]">Bhrigu Nandi Nadi Perspective</div>
                      <p className="text-[#C8C4D4] leading-relaxed">{row.bnnView}</p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#9E9AA8]">Numerology Perspective</div>
                      <p className="text-[#C8C4D4] leading-relaxed">{row.numerologyView}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10 text-sm text-[#F4F1EA]">
                    <span className="text-xs text-[#D4AF37] mr-2">Unified Clarity:</span>
                    {row.unifiedClarity}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-[#0D0D18] border border-white/10 text-center space-y-4">
              <p className="text-sm text-[#B8B4C4]">
                Compare how Lal Kitab, Bhrigu Nandi Nadi, and Numerology converge across your life pillars.
              </p>
              <button
                type="button"
                onClick={() => onRunComparison(false)}
                className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors"
              >
                Generate Multi-System Comparison
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
