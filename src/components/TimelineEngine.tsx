import React, { useState } from 'react';
import { AncientPatternChart } from '../lib/ancientEngine';
import { UiStrings } from '../lib/i18n';

interface TimelineEngineProps {
  chart: AncientPatternChart;
  t: UiStrings;
}

export const TimelineEngine: React.FC<TimelineEngineProps> = ({ chart, t }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const activeYearEntry =
    chart.numerology.nineYearTimeline.find((item) => item.year === selectedYear) ||
    chart.numerology.nineYearTimeline[2];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-2 max-w-2xl">
        <div className="text-xs text-[#D4AF37]">
          Timing & Cycle Intelligence · {chart.input.fullName}
        </div>
        <h2 className="text-3xl sm:text-4xl font-display text-[#F4F1EA] text-balance">
          {t.timelineTitle}
        </h2>
        <p className="text-sm text-[#B8B4C4] leading-relaxed">
          Explore how your 9-Year Personal Cycle, Lal Kitab Annual Varshaphal, and Bhrigu Nandi Nadi 12-Year Jupiter Progression align across seasons of initiation, craft, and renewal.
        </p>
      </div>

      {/* 9-Year Personal Year Interactive Bar Chart */}
      <div className="p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-white/10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-[#9E9AA8]">9-Year Numerology Cycle Arc</div>
            <h3 className="text-2xl font-display text-[#F4F1EA] mt-1">
              {activeYearEntry.year} · Personal Year {activeYearEntry.personalYear} —{' '}
              {activeYearEntry.title}
            </h3>
          </div>
          <div className="text-xs text-[#D4AF37] font-mono-tabular">
            {activeYearEntry.year === 2026
              ? 'Active Current Year'
              : activeYearEntry.year < 2026
                ? 'Past Reflection Window'
                : 'Upcoming Horizon'}
          </div>
        </div>

        {/* Interactive bars */}
        <div className="grid grid-cols-9 gap-2 sm:gap-3 items-end h-44 pt-4">
          {chart.numerology.nineYearTimeline.map((entry) => {
            const isSelected = entry.year === selectedYear;
            const isCurrent = entry.year === 2026;
            return (
              <button
                key={entry.year}
                type="button"
                onClick={() => setSelectedYear(entry.year)}
                className="flex flex-col items-center justify-end h-full group focus-visible:outline-none"
              >
                <span className="text-[11px] font-mono-tabular text-[#9E9AA8] mb-2">
                  Y{entry.personalYear}
                </span>
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    style={{ height: `${entry.intensity}%` }}
                    className={`w-full max-w-[44px] rounded-t-md transition-colors ${
                      isSelected
                        ? 'bg-[#D4AF37]'
                        : isCurrent
                          ? 'bg-[#6D4AFF]/70 group-hover:bg-[#6D4AFF]'
                          : 'bg-white/12 group-hover:bg-white/25'
                    }`}
                  />
                </div>
                <span
                  className={`text-xs font-mono-tabular mt-2.5 ${
                    isSelected ? 'text-[#D4AF37] font-semibold' : 'text-[#9E9AA8]'
                  }`}
                >
                  {entry.year}
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-5 rounded-lg bg-[#080811] border border-white/8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#D4AF37]">Selected Year Guidance</div>
            <p className="text-sm text-[#E4E0EC] leading-relaxed">{activeYearEntry.focus}</p>
          </div>
          <div className="text-xs text-[#9E9AA8] font-mono-tabular whitespace-nowrap shrink-0">
            Momentum Index: {activeYearEntry.intensity} / 100
          </div>
        </div>
      </div>

      {/* Bhrigu Nandi Nadi Jupiter & Saturn Transformation Milestones */}
      <div className="space-y-5">
        <div className="space-y-1">
          <div className="text-xs text-[#A690FF]">Bhrigu Nandi Nadi Progression</div>
          <h3 className="text-2xl font-display text-[#F4F1EA]">
            12-Year Jeeva (Jupiter) Transformation Arc
          </h3>
          <p className="text-sm text-[#9E9AA8]">{chart.bnn.saturnCyclePhase}</p>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {chart.bnn.transformationMilestones.map((m) => {
            const isNow = m.age === chart.age;
            return (
              <div
                key={m.age}
                className={`py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline ${
                  isNow ? 'bg-[#D4AF37]/5 -mx-4 px-4 rounded-lg' : ''
                }`}
              >
                <div className="md:col-span-2 font-mono-tabular text-sm text-[#D4AF37]">
                  Age {m.age} · {m.year}
                </div>
                <div className="md:col-span-3 text-sm font-medium text-[#F4F1EA]">
                  {m.theme}
                </div>
                <div className="md:col-span-3 text-xs font-mono-tabular text-[#A690FF]">
                  {m.cycle}
                </div>
                <div className="md:col-span-4 text-sm text-[#C8C4D4] leading-relaxed">
                  {m.guidance}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lal Kitab Karmic Tendency Reflections */}
      <div className="space-y-5">
        <div className="space-y-1">
          <div className="text-xs text-[#D4AF37]">Lal Kitab Awareness Map</div>
          <h3 className="text-2xl font-display text-[#F4F1EA]">
            Karmic Tendencies & Practical Grounding
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {chart.lalKitab.karmicTendencies.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3"
            >
              <div className="text-xs text-[#9E9AA8] font-mono-tabular">{item.origin}</div>
              <h4 className="text-lg font-display text-[#F4F1EA]">{item.name}</h4>
              <p className="text-sm text-[#B8B4C4] leading-relaxed">
                {item.psychologicalPattern}
              </p>
              <div className="pt-3 border-t border-white/10 text-xs text-[#E4E0EC] leading-relaxed">
                <span className="text-[#D4AF37] block mb-1">Practical Balance Action</span>
                {item.practicalBalance}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
