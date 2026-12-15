import React from 'react';
import { User } from 'firebase/auth';
import { Download, LogIn, LogOut, Trash2, ArrowUpRight } from 'lucide-react';
import { AncientPatternChart, ReportTier } from '../lib/ancientEngine';
import { AiReportData, exportPatternReportPdf } from '../lib/pdfReport';
import { UiStrings } from '../lib/i18n';

export interface SavedReportDoc {
  id: string;
  tier: ReportTier;
  language: string;
  subjectName: string;
  birthDate: string;
  birthTime?: string;
  birthPlace?: string;
  concern?: string;
  headline: string;
  summary: string;
  strengths: string[];
  imbalanceAreas: string[];
  practicalActions: string[];
  selfReflection: string;
  driverNumber: number;
  conductorNumber: number;
  personalYear: number;
  dominantTrine: string;
  lalKitabFocusHouse: number;
  createdAtLabel: string;
}

interface DashboardViewProps {
  user: User | null;
  authReady: boolean;
  chart: AncientPatternChart;
  unlockedTiers: ReportTier[];
  savedReports: SavedReportDoc[];
  t: UiStrings;
  onSignIn: () => void;
  onSignOut: () => void;
  onDeleteReport: (id: string) => void;
  onOpenSavedReport: (doc: SavedReportDoc) => void;
  onNavigateUnlock: () => void;
}

const TIER_NAMES: Record<ReportTier, string> = {
  free: 'Free Overview',
  level1: 'Level 1 · Numerology',
  level2: 'Level 2 · Lal Kitab',
  level3: 'Level 3 · Bhrigu Nandi',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  authReady,
  chart,
  unlockedTiers,
  savedReports,
  t,
  onSignIn,
  onSignOut,
  onDeleteReport,
  onOpenSavedReport,
  onNavigateUnlock,
}) => {
  const handleDownloadSaved = (doc: SavedReportDoc) => {
    const reconstructed: AiReportData = {
      tier: doc.tier,
      headline: doc.headline,
      executiveSummary: doc.summary,
      personalityOverview: doc.summary,
      emotionalTendencies: `Guided by Personal Year ${doc.personalYear} and ${doc.dominantTrine}.`,
      currentLifePhase: `Active Personal Year ${doc.personalYear} · Lal Kitab House ${doc.lalKitabFocusHouse}.`,
      careerDirection: 'See strengths and grounded practical balance actions below.',
      relationshipDynamics: 'Cultivate clarity, steady boundaries, and mutual pacing.',
      strengths: doc.strengths,
      imbalanceAreas: doc.imbalanceAreas,
      practicalActions: doc.practicalActions,
      selfReflection: doc.selfReflection,
    };
    exportPatternReportPdf(chart, reconstructed);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs text-[#D4AF37]">
            {user ? `Signed in as ${user.displayName || user.email}` : 'Personal Sanctuary'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-display text-[#F4F1EA]">{t.dashboardTitle}</h2>
        </div>

        <div className="flex items-center gap-3">
          {!authReady ? (
            <span className="text-xs text-[#9E9AA8]">Checking account...</span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-white/12 text-[#C8C4D4] hover:text-[#F4F1EA] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Daily Resonance Insight + Unlocked Tier Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-white/10 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#D4AF37]">
            <span>Daily Pattern Resonance · {chart.dailyInsight.dateLabel}</span>
            <span className="font-mono-tabular">Day Vibration {chart.dailyInsight.resonanceNumber}</span>
          </div>
          <h3 className="text-2xl font-display text-[#F4F1EA]">
            {chart.dailyInsight.headline}
          </h3>
          <p className="text-sm text-[#C8C4D4] leading-relaxed">
            {chart.dailyInsight.guidance}
          </p>
          <div className="pt-4 border-t border-white/10 text-xs text-[#E4E0EC]">
            <span className="text-[#D4AF37] mr-2">Today’s Micro-Practice:</span>
            {chart.dailyInsight.microPractice}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-white/10 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs text-[#9E9AA8]">Active Intelligence Entitlements</div>
            <div className="space-y-2.5 text-sm">
              {(['free', 'level1', 'level2', 'level3'] as ReportTier[]).map((tier) => {
                const active = unlockedTiers.includes(tier);
                return (
                  <div
                    key={tier}
                    className="flex items-center justify-between py-1.5 border-b border-white/6 last:border-0"
                  >
                    <span className={active ? 'text-[#F4F1EA]' : 'text-[#7A768A]'}>
                      {TIER_NAMES[tier]}
                    </span>
                    <span
                      className={`text-xs ${active ? 'text-[#D4AF37]' : 'text-[#6C6880]'}`}
                    >
                      {active ? 'Active' : 'Locked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {unlockedTiers.length < 4 && (
            <button
              type="button"
              onClick={onNavigateUnlock}
              className="w-full py-2.5 px-4 rounded-lg border border-[#D4AF37]/50 text-xs font-medium text-[#F4F1EA] hover:bg-[#D4AF37]/12 transition-colors"
            >
              Explore Deeper Intelligence Tiers
            </button>
          )}
        </div>
      </div>

      {/* Saved Report History */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-display text-[#F4F1EA]">Saved Report History</h3>
          <span className="text-xs text-[#9E9AA8] font-mono-tabular">
            {savedReports.length} {savedReports.length === 1 ? 'report' : 'reports'}
          </span>
        </div>

        {!user ? (
          <div className="p-8 rounded-xl bg-[#0C0C16] border border-white/10 text-center space-y-4">
            <h4 className="text-xl font-display text-[#F4F1EA]">
              Sync Your Readings Across Devices
            </h4>
            <p className="text-sm text-[#B8B4C4] max-w-md mx-auto leading-relaxed">
              Sign in with Google to save your Lal Kitab, Bhrigu Nandi Nadi, and Numerology reports securely to your private Firebase history.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          </div>
        ) : savedReports.length === 0 ? (
          <div className="p-8 rounded-xl bg-[#0C0C16] border border-white/10 text-center space-y-3">
            <h4 className="text-xl font-display text-[#F4F1EA]">No Saved Reports Yet</h4>
            <p className="text-sm text-[#B8B4C4] max-w-md mx-auto">
              Generate any Free or Premium intelligence report and select “Save to Dashboard” to keep it in your permanent archive.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10 border-y border-white/10">
            {savedReports.map((item) => (
              <div
                key={item.id}
                className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E9AA8]">
                    <span className="text-[#D4AF37]">{TIER_NAMES[item.tier]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.subjectName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{item.birthDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.createdAtLabel}</span>
                  </div>
                  <h4 className="text-xl font-display text-[#F4F1EA]">{item.headline}</h4>
                  <p className="text-xs text-[#B8B4C4] line-clamp-2 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSavedReport(item)}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg bg-white/8 text-[#F4F1EA] hover:bg-white/15 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSaved(item)}
                    className="p-2 rounded-lg border border-white/10 text-[#C8C4D4] hover:text-[#D4AF37] hover:border-[#D4AF37]/40 transition-colors"
                    aria-label="Download PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReport(item.id)}
                    className="p-2 rounded-lg border border-white/10 text-[#9E9AA8] hover:text-red-300 hover:border-red-400/40 transition-colors"
                    aria-label="Delete saved report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
