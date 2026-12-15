import React, { useState } from 'react';
import { Check, Lock, ShieldCheck, X } from 'lucide-react';
import { ReportTier } from '../lib/ancientEngine';

export interface PremiumTierSpec {
  id: Exclude<ReportTier, 'free'>;
  levelLabel: string;
  title: string;
  audience: string;
  priceInr: string;
  priceUsd: string;
  requiresBirthTime?: boolean;
  description: string;
  deliverables: string[];
}

export const PREMIUM_TIERS: PremiumTierSpec[] = [
  {
    id: 'level1',
    levelLabel: 'Level 01 · Entry Intelligence',
    title: 'AI Numerology Intelligence Report',
    audience: 'For immediate behavioral & cycle clarity',
    priceInr: '₹599',
    priceUsd: '$9',
    description:
      'Complete synthesis of Lo Shu Grid planes, Chaldean and Pythagorean name harmonics, missing energy balance, and your 9-year Personal Year roadmap.',
    deliverables: [
      'Interactive 3×3 Lo Shu Grid & 6 Arrow Planes',
      'Chaldean compound & Pythagorean Soul/Expression harmonics',
      'Missing numbers & repeated energy guidance',
      'Personal Year 9-year cycle forecast + PDF export',
    ],
  },
  {
    id: 'level2',
    levelLabel: 'Level 02 · Karmic Architecture',
    title: 'Advanced Lal Kitab Intelligence',
    audience: 'For house balance, relationships & practical Upayas',
    priceInr: '₹2,499',
    priceUsd: '$29',
    requiresBirthTime: true,
    description:
      'Deep 12-house Lal Kitab Kundli reading examining karmic pressure loops, emotional blocks, financial habits, Varshaphal shifts, and non-superstitious remedies.',
    deliverables: [
      'Interactive 12-House North Indian Lal Kitab Chart',
      'Karmic pressure patterns (Rina reflections) & emotional blocks',
      'Relationship & financial tendency decoding',
      'Varshaphal annual house shift + symbolic balance actions',
    ],
  },
  {
    id: 'level3',
    levelLabel: 'Level 03 · Elite Synthesis',
    title: 'Bhrigu Nandi Nadi Intelligence',
    audience: 'For planetary chains & major transformation arcs',
    priceInr: '₹5,999',
    priceUsd: '$69',
    requiresBirthTime: true,
    description:
      'Rare Bhrigu Nandi Nadi directional trine decoding uniting your Jeeva (Jupiter) and Karma (Saturn) planetary chains with multi-decade progression milestones.',
    deliverables: [
      'East · South · West · North Directional Trine Compass',
      'Jupiter (Jeeva) & Saturn (Karma) planetary chain analysis',
      '12-year progression & major transformation cycles',
      'Directional life guidance + AI Mentor deep context',
    ],
  },
];

interface PremiumFunnelProps {
  unlockedTiers: ReportTier[];
  hasExactTime: boolean;
  onUnlockTier: (tier: Exclude<ReportTier, 'free'>, birthTime?: string, birthPlace?: string) => void;
  onOpenReport: (tier: ReportTier) => void;
  checkoutModalTier: Exclude<ReportTier, 'free'> | null;
  onCloseCheckout: () => void;
  onRequestCheckout: (tier: Exclude<ReportTier, 'free'>) => void;
}

export const PremiumFunnel: React.FC<PremiumFunnelProps> = ({
  unlockedTiers,
  hasExactTime,
  onUnlockTier,
  onOpenReport,
  checkoutModalTier,
  onCloseCheckout,
  onRequestCheckout,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'stripe'>('razorpay');
  const [modalBirthTime, setModalBirthTime] = useState('');
  const [modalBirthPlace, setModalBirthPlace] = useState('');
  const [processing, setProcessing] = useState(false);

  const activeSpec = PREMIUM_TIERS.find((t) => t.id === checkoutModalTier);

  const handleConfirmUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutModalTier) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 650));
    onUnlockTier(
      checkoutModalTier,
      modalBirthTime.trim() || undefined,
      modalBirthPlace.trim() || undefined
    );
    setProcessing(false);
    onCloseCheckout();
  };

  return (
    <section id="premium-tiers" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <div className="text-xs text-[#D4AF37]">Three Progressive Depth Layers</div>
        <h2 className="text-3xl sm:text-4xl font-display text-[#F4F1EA] text-balance">
          Unlock Deeper Ancient Intelligence
        </h2>
        <p className="text-sm sm:text-base text-[#B8B4C4] leading-relaxed">
          Begin free, then expand into Numerology, Lal Kitab, and Bhrigu Nandi Nadi only when the patterns resonate with your lived experience.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PREMIUM_TIERS.map((tier) => {
          const unlocked = unlockedTiers.includes(tier.id);
          const isFeatured = tier.id === 'level2';
          return (
            <div
              key={tier.id}
              className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between border transition-colors ${
                isFeatured
                  ? 'bg-[#101020] border-[#D4AF37]/45'
                  : 'bg-[#0C0C16] border-white/10'
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#D4AF37]">
                    <span>{tier.levelLabel}</span>
                    {unlocked && <span className="text-emerald-400">Unlocked</span>}
                  </div>
                  <h3 className="text-2xl font-display text-[#F4F1EA]">{tier.title}</h3>
                  <p className="text-xs text-[#9E9AA8]">{tier.audience}</p>
                </div>

                <div className="flex items-baseline gap-2 border-y border-white/10 py-4">
                  <span className="text-3xl font-mono-tabular font-semibold text-[#F4F1EA]">
                    {tier.priceInr}
                  </span>
                  <span className="text-xs text-[#9E9AA8] font-mono-tabular">
                    · {tier.priceUsd} USD · One-time synthesis
                  </span>
                </div>

                <p className="text-sm text-[#C8C4D4] leading-relaxed">{tier.description}</p>

                <ul className="space-y-2.5 text-xs text-[#D4D0DE]">
                  {tier.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-white/10">
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onOpenReport(tier.id)}
                    className="w-full py-2.5 px-4 rounded-lg text-sm font-medium bg-white/10 text-[#F4F1EA] hover:bg-white/15 transition-colors whitespace-nowrap"
                  >
                    Open {tier.id === 'level1' ? 'Numerology' : tier.id === 'level2' ? 'Lal Kitab' : 'BNN'} Report
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestCheckout(tier.id)}
                    className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                      isFeatured
                        ? 'bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158]'
                        : 'border border-[#D4AF37]/50 text-[#F4F1EA] hover:bg-[#D4AF37]/12'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Unlock for {tier.priceInr}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkout / Precision Input Modal */}
      {activeSpec && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlock-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl bg-[#0E0E1A] border border-white/12 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#D4AF37]">{activeSpec.levelLabel}</div>
                <h3 id="unlock-modal-title" className="text-2xl font-display text-[#F4F1EA] mt-1">
                  {activeSpec.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseCheckout}
                className="p-2 rounded-lg text-[#9E9AA8] hover:text-[#F4F1EA] hover:bg-white/5 transition-colors"
                aria-label="Close unlock dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmUnlock} className="space-y-5">
              {activeSpec.requiresBirthTime && !hasExactTime && (
                <div className="p-4 rounded-lg bg-[#141428] border border-[#D4AF37]/25 space-y-3">
                  <div className="text-xs text-[#D4AF37]">
                    Enhance House Precision (Recommended for Lal Kitab & BNN)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#B8B4C4] mb-1">Birth Time</label>
                      <input
                        type="time"
                        value={modalBirthTime}
                        onChange={(e) => setModalBirthTime(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-[#080811] border border-white/12 text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#B8B4C4] mb-1">Birth Place</label>
                      <input
                        type="text"
                        placeholder="e.g., Jaipur, India"
                        value={modalBirthPlace}
                        onChange={(e) => setModalBirthPlace(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-[#080811] border border-white/12 text-[#F4F1EA] placeholder:text-[#666278] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs text-[#9E9AA8]">Payment Gateway</div>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#080811] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                      paymentMethod === 'razorpay'
                        ? 'bg-[#D4AF37] text-[#06060C]'
                        : 'text-[#B8B4C4] hover:text-[#F4F1EA]'
                    }`}
                  >
                    Razorpay · UPI / INR ({activeSpec.priceInr})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe')}
                    className={`py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                      paymentMethod === 'stripe'
                        ? 'bg-[#D4AF37] text-[#06060C]'
                        : 'text-[#B8B4C4] hover:text-[#F4F1EA]'
                    }`}
                  >
                    Stripe · Global ({activeSpec.priceUsd})
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#9E9AA8] leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  Preview checkout activates this tier immediately in your session (and saves your entitlement to Firebase if signed in) with no live card charge.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onCloseCheckout}
                  className="px-4 py-2.5 text-sm font-medium rounded-lg text-[#B8B4C4] hover:text-[#F4F1EA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors disabled:opacity-60"
                >
                  {processing
                    ? 'Activating Intelligence...'
                    : `Activate ${paymentMethod === 'razorpay' ? activeSpec.priceInr : activeSpec.priceUsd} Tier`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
