import React, { useState } from 'react';
import { ArrowRight, BookOpen, MessageSquare } from 'lucide-react';
import { ACADEMY_MODULES, AcademyModule } from '../data/academyContent';
import { UiStrings } from '../lib/i18n';

interface LearningAcademyProps {
  t: UiStrings;
  onDiscussInMentor: (prompt: string) => void;
}

const FILTERS: ('All' | AcademyModule['system'])[] = [
  'All',
  'Lal Kitab',
  'Bhrigu Nandi Nadi',
  'Numerology',
  'Pattern Psychology',
];

export const LearningAcademy: React.FC<LearningAcademyProps> = ({ t, onDiscussInMentor }) => {
  const [filter, setFilter] = useState<'All' | AcademyModule['system']>('All');
  const [activeModule, setActiveModule] = useState<AcademyModule>(ACADEMY_MODULES[0]);

  const filteredModules =
    filter === 'All'
      ? ACADEMY_MODULES
      : ACADEMY_MODULES.filter((mod) => mod.system === filter);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Editorial Sanctuary Banner */}
      <div className="relative rounded-xl overflow-hidden border border-white/10 min-h-[260px] flex items-end">
        <img
          src="/src/assets/images/card_academy_sanctuary_1795155469461.jpg"
          alt="Minimalist basalt architectural observatory reflecting golden geometry"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06060C] via-[#06060C]/70 to-transparent" />
        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-2">
          <div className="text-xs text-[#D4AF37]">
            Knowledge & Clarity Curriculum · 6 Foundational Modules
          </div>
          <h2 className="text-3xl sm:text-4xl font-display text-[#F4F1EA] text-balance">
            {t.academyTitle}
          </h2>
          <p className="text-sm text-[#D4D0DE] leading-relaxed">
            Master the real structure behind Lal Kitab, Bhrigu Nandi Nadi, Lo Shu Grid, and classical Numerology—stripped of superstition and translated into modern human pattern literacy.
          </p>
        </div>
      </div>

      {/* Interactive System Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0D0D18] border border-white/10 w-fit">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setFilter(item);
              const next =
                item === 'All'
                  ? ACADEMY_MODULES[0]
                  : ACADEMY_MODULES.find((m) => m.system === item);
              if (next) setActiveModule(next);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === item
                ? 'bg-[#D4AF37] text-[#06060C]'
                : 'text-[#B8B4C4] hover:text-[#F4F1EA]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Master-Detail Curriculum Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10">
          {filteredModules.map((mod) => {
            const isSelected = activeModule.id === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod)}
                className={`w-full text-left py-5 px-4 transition-colors space-y-1.5 ${
                  isSelected ? 'bg-[#101020]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs text-[#9E9AA8]">
                  <span className="font-mono-tabular text-[#D4AF37]">{mod.index}.</span>
                  <span>{mod.system}</span>
                  <span aria-hidden="true">·</span>
                  <span>{mod.readTime}</span>
                </div>
                <h3 className="text-xl font-display text-[#F4F1EA]">{mod.title}</h3>
                <p className="text-xs text-[#B8B4C4] leading-relaxed">{mod.subtitle}</p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[#0C0C16] border border-white/10 space-y-7">
          <div className="space-y-2 border-b border-white/10 pb-5">
            <div className="flex items-center gap-2 text-xs text-[#D4AF37]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Module {activeModule.index}</span>
              <span aria-hidden="true">·</span>
              <span>{activeModule.system}</span>
              <span aria-hidden="true">·</span>
              <span>{activeModule.readTime}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-display text-[#F4F1EA]">
              {activeModule.title}
            </h3>
            <p className="text-sm text-[#C8C4D4] leading-relaxed pt-1">
              {activeModule.overview}
            </p>
          </div>

          <div className="space-y-5">
            <div className="text-xs text-[#9E9AA8]">Core Conceptual Pillars</div>
            {activeModule.keyPrinciples.map((kp, i) => (
              <div key={i} className="space-y-1">
                <h4 className="text-base font-medium text-[#F4F1EA]">{kp.heading}</h4>
                <p className="text-sm text-[#B8B4C4] leading-relaxed">{kp.explanation}</p>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-lg bg-[#080811] border border-white/8 space-y-2">
            <div className="text-xs text-[#D4AF37]">Applied Pattern Example</div>
            <p className="text-sm text-[#E4E0EC] leading-relaxed">
              {activeModule.practicalExample}
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-md">
              <div className="text-xs text-[#A690FF]">Self-Inquiry Prompt</div>
              <p className="text-xs text-[#D4D0DE] leading-relaxed">
                {activeModule.reflectionPrompt}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onDiscussInMentor(
                  `I just read the "${activeModule.title}" lesson. How does this principle show up specifically in my birth chart?`
                )
              }
              className="px-4 py-2.5 text-xs font-medium rounded-lg border border-[#D4AF37]/50 text-[#F4F1EA] hover:bg-[#D4AF37]/12 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Apply to My Chart</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
