import React, { useEffect, useState } from 'react';
import { AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { formatClientApiError } from '../lib/aiError';

export interface UiAiError {
  message: string;
  retryAfterSeconds?: number;
}

interface AiErrorBannerProps {
  error: UiAiError | string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
}

export const AiErrorBanner: React.FC<AiErrorBannerProps> = ({
  error,
  onRetry,
  retryLabel = 'Try Again',
  compact = false,
}) => {
  const normalized =
    typeof error === 'string'
      ? formatClientApiError(error)
      : {
          ...formatClientApiError(error.message),
          retryAfterSeconds:
            error.retryAfterSeconds ?? formatClientApiError(error.message).retryAfterSeconds,
        };

  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    normalized.retryAfterSeconds ?? 0
  );

  useEffect(() => {
    setRemainingSeconds(normalized.retryAfterSeconds ?? 0);
  }, [normalized.message, normalized.retryAfterSeconds]);

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remainingSeconds > 0]);

  const isCoolingDown = remainingSeconds > 0;

  return (
    <div
      role="alert"
      className={`${
        compact ? 'p-3.5' : 'p-5'
      } rounded-xl bg-red-950/30 border border-red-400/25 text-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
        <p className={`${compact ? 'text-xs' : 'text-sm'} leading-relaxed break-words min-w-0`}>
          {normalized.message}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isCoolingDown}
          className="px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isCoolingDown ? (
            <>
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono-tabular">Retry in {remainingSeconds}s</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{retryLabel}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
