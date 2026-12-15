import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { AncientPatternChart, LanguageCode } from '../lib/ancientEngine';
import { UiStrings } from '../lib/i18n';
import { formatClientApiError } from '../lib/aiError';
import { AiErrorBanner, UiAiError } from './AiErrorBanner';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  focusTopic: string;
}

interface MentorChatProps {
  chart: AncientPatternChart;
  language: LanguageCode;
  t: UiStrings;
  messages: ChatTurn[];
  prefillPrompt: string | null;
  onClearPrefill: () => void;
  onPersistMessage: (role: 'user' | 'assistant', content: string, focusTopic: string) => Promise<void>;
  onClearLocalChat: () => void;
}

const TOPICS = [
  'Career Direction',
  'Emotional Balance',
  'Relationship Dynamics',
  'Practical Remedies',
  'Current Life Cycle',
];

const STARTER_PROMPTS: Record<string, string[]> = {
  'Career Direction': [
    'Why do I feel torn between stability and a more meaningful career direction right now?',
    'How does my Bhrigu Nandi Saturn chain shape my ideal work rhythm?',
  ],
  'Emotional Balance': [
    'What emotional pattern is repeating for me, and what daily habit softens it?',
    'How can I ground my nervous system during my current Personal Year?',
  ],
  'Relationship Dynamics': [
    'What blind spot do I carry in close partnerships according to Lal Kitab?',
    'How do I build deeper mutual clarity without over-giving?',
  ],
  'Practical Remedies': [
    'Suggest three realistic, non-superstitious Lal Kitab balance actions for my focus house.',
    'How can I consciously cultivate the missing numbers in my Lo Shu Grid?',
  ],
  'Current Life Cycle': [
    'What should I prioritize—and what should I pause—over the next 6 months?',
    'How do my Varshaphal house and Jupiter progression work together this year?',
  ],
};

export const MentorChat: React.FC<MentorChatProps> = ({
  chart,
  language,
  t,
  messages,
  prefillPrompt,
  onClearPrefill,
  onPersistMessage,
  onClearLocalChat,
}) => {
  const [focusTopic, setFocusTopic] = useState<string>(TOPICS[0]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<UiAiError | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onClearPrefill();
    }
  }, [prefillPrompt, onClearPrefill]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isSending]);

  const sendMessage = async (textToSend?: string, skipPersistUser = false) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || isSending) return;

    if (!skipPersistUser) {
      setInput('');
    }
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setIsSending(true);

    try {
      if (!skipPersistUser) {
        await onPersistMessage('user', clean, focusTopic);
      }

      const res = await fetch('/api/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          chart,
          focusTopic,
          language,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const parsed = formatClientApiError(
          data?.error,
          'Could not reach the AI Mentor right now.'
        );
        setErrorMsg({
          message: parsed.message,
          retryAfterSeconds: data?.retryAfterSeconds ?? parsed.retryAfterSeconds,
        });
        setLastFailedPrompt(clean);
        return;
      }

      await onPersistMessage('assistant', data.reply, focusTopic);
    } catch (err: unknown) {
      setErrorMsg(formatClientApiError(err, 'Unable to generate mentor response right now.'));
      setLastFailedPrompt(clean);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Chart Context & Topic Filters */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <div className="text-xs text-[#D4AF37]">AI Spiritual Mentor</div>
            <h2 className="text-3xl font-display text-[#F4F1EA]">
              Reflective Pattern Guidance
            </h2>
            <p className="text-sm text-[#B8B4C4] leading-relaxed">
              Ask grounded questions anchored directly to your Lal Kitab houses, Bhrigu Nandi chains, and Lo Shu numbers—without fear or fatalism.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#0C0C16] border border-white/10 space-y-3 text-xs">
            <div className="text-[#D4AF37]">Active Chart Context</div>
            <div className="space-y-1.5 text-[#C8C4D4]">
              <div className="flex justify-between">
                <span className="text-[#9E9AA8]">Subject</span>
                <span className="text-[#F4F1EA] font-medium">{chart.input.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9E9AA8]">Driver / Conductor</span>
                <span className="font-mono-tabular text-[#F4F1EA]">
                  {chart.numerology.driverNumber} / {chart.numerology.conductorNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9E9AA8]">Lal Kitab Focus</span>
                <span className="font-mono-tabular text-[#F4F1EA]">
                  House {chart.lalKitab.focusHouse} · Varshaphal H{chart.lalKitab.varshaphalHouse}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9E9AA8]">BNN Primary Axis</span>
                <span className="text-[#F4F1EA]">{chart.bnn.dominantTrine.direction} Axis</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs text-[#9E9AA8]">Select Reflection Theme</div>
            <div className="flex flex-col gap-1.5">
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setFocusTopic(topic)}
                  className={`text-left px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    focusTopic === topic
                      ? 'bg-[#D4AF37]/15 text-[#F4F1EA] border border-[#D4AF37]/40'
                      : 'bg-[#0C0C16] text-[#B8B4C4] border border-white/8 hover:text-[#F4F1EA]'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right column: Conversation Workspace */}
        <div className="lg:col-span-8 rounded-xl bg-[#0B0B15] border border-white/10 flex flex-col min-h-[560px] max-h-[720px]">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
            <div className="text-xs text-[#C8C4D4]">
              Theme: <span className="text-[#D4AF37]">{focusTopic}</span>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearLocalChat}
                className="text-xs text-[#9E9AA8] hover:text-[#F4F1EA] inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear View</span>
              </button>
            )}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="py-8 space-y-6">
                <div className="space-y-2 max-w-lg">
                  <h3 className="text-2xl font-display text-[#F4F1EA]">
                    Welcome, {chart.input.fullName.split(' ')[0]}.
                  </h3>
                  <p className="text-sm text-[#B8B4C4] leading-relaxed">
                    Your Personal Year {chart.numerology.personalYear} ({chart.numerology.personalYearTheme}) and{' '}
                    {chart.bnn.dominantTrine.direction} Bhrigu Nandi axis are loaded. Choose a reflection prompt below or write what is on your mind.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {(STARTER_PROMPTS[focusTopic] || STARTER_PROMPTS['Career Direction']).map(
                    (promptText, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendMessage(promptText)}
                        className="text-left p-4 rounded-lg bg-[#101020] border border-white/10 hover:border-[#D4AF37]/45 text-sm text-[#E4E0EC] transition-colors"
                      >
                        {promptText}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[11px] text-[#8F8B9C] mb-1.5">
                    {msg.role === 'user' ? chart.input.fullName.split(' ')[0] : 'SutraAI Mentor'} ·{' '}
                    {msg.focusTopic}
                  </div>
                  <div
                    className={`max-w-[88%] rounded-xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F4F1EA]'
                        : 'bg-[#121222] border border-white/10 text-[#E4E0EC]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}

            {isSending && (
              <div className="text-xs text-[#D4AF37] animate-pulse">
                Reflecting on your Lal Kitab & Bhrigu Nandi patterns...
              </div>
            )}

            {errorMsg && (
              <AiErrorBanner
                error={errorMsg}
                compact
                onRetry={
                  lastFailedPrompt ? () => sendMessage(lastFailedPrompt, true) : undefined
                }
                retryLabel="Retry"
              />
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-white/10 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.mentorPlaceholder}
              maxLength={1500}
              className="flex-1 px-4 py-3 text-sm rounded-lg bg-[#07070F] border border-white/12 text-[#F4F1EA] placeholder:text-[#6C6880] focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="px-5 py-3 rounded-lg bg-[#D4AF37] text-[#06060C] text-sm font-medium hover:bg-[#E5C158] transition-colors disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{t.sendMessage}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
