export interface ParsedAiError {
  status: number;
  code: string;
  message: string;
  retryAfterSeconds?: number;
  isRateLimited: boolean;
  isRetryable: boolean;
}

interface RawGeminiErrorEnvelope {
  error?: {
    code?: number;
    status?: string;
    message?: string;
    details?: Array<{
      '@type'?: string;
      retryDelay?: string;
      reason?: string;
    }>;
  };
}

function parseRetryDelayToSeconds(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const match = raw.match(/(\d+(?:\.\d+)?)\s*s/i);
  if (!match) return undefined;
  const parsed = Math.ceil(Number(match[1]));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function extractRetryFromMessage(message: string): number | undefined {
  const retryInMatch = message.match(/retry\s+in\s+(\d+(?:\.\d+)?)\s*s/i);
  if (retryInMatch) {
    const secs = Math.ceil(Number(retryInMatch[1]));
    if (Number.isFinite(secs) && secs > 0) return secs;
  }
  const delayMatch = message.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (delayMatch) {
    const secs = Math.ceil(Number(delayMatch[1]));
    if (Number.isFinite(secs) && secs > 0) return secs;
  }
  return undefined;
}

function tryParseJsonEnvelope(text: string): RawGeminiErrorEnvelope | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object') {
      return parsed as RawGeminiErrorEnvelope;
    }
  } catch {
    // Not valid JSON
  }
  return null;
}

export function parseGeminiApiError(
  error: unknown,
  fallbackMessage = 'Unable to complete the AI request right now. Please try again shortly.'
): ParsedAiError {
  const errObj = (error && typeof error === 'object' ? error : {}) as {
    status?: number;
    code?: number | string;
    message?: string;
  };

  const rawMessage =
    typeof error === 'string'
      ? error
      : typeof errObj.message === 'string'
        ? errObj.message
        : '';

  const envelope = tryParseJsonEnvelope(rawMessage);
  const nestedError = envelope?.error;

  const statusFromErr =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof nestedError?.code === 'number'
        ? nestedError.code
        : 500;

  const statusText = (
    nestedError?.status ||
    (typeof errObj.code === 'string' ? errObj.code : '') ||
    ''
  ).toUpperCase();

  const innerMessage = nestedError?.message || rawMessage || '';
  const combinedLower = `${statusText} ${innerMessage}`.toLowerCase();

  let retryAfterSeconds: number | undefined;
  if (Array.isArray(nestedError?.details)) {
    for (const detail of nestedError.details) {
      if (detail?.retryDelay) {
        retryAfterSeconds = parseRetryDelayToSeconds(detail.retryDelay);
        if (retryAfterSeconds) break;
      }
    }
  }
  if (!retryAfterSeconds && innerMessage) {
    retryAfterSeconds = extractRetryFromMessage(innerMessage);
  }

  // 429 Rate Limit / Quota Exhausted
  if (
    statusFromErr === 429 ||
    statusText === 'RESOURCE_EXHAUSTED' ||
    combinedLower.includes('quota') ||
    combinedLower.includes('rate limit') ||
    combinedLower.includes('resource_exhausted')
  ) {
    const waitHint = retryAfterSeconds
      ? ` Please wait about ${retryAfterSeconds} seconds and try again.`
      : ' Please wait a moment and try again.';

    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: `AI request limit reached on the free tier.${waitHint} For higher limits, select a billing-enabled API key in Settings > Secrets.`,
      retryAfterSeconds: retryAfterSeconds ?? 30,
      isRateLimited: true,
      isRetryable: true,
    };
  }

  // 401 / 403 / API key invalid
  if (
    statusFromErr === 401 ||
    statusFromErr === 403 ||
    statusText === 'PERMISSION_DENIED' ||
    statusText === 'UNAUTHENTICATED' ||
    combinedLower.includes('api_key_invalid') ||
    combinedLower.includes('api key not valid') ||
    combinedLower.includes('gemini_api_key is not configured')
  ) {
    return {
      status: statusFromErr === 400 || statusFromErr === 401 ? statusFromErr : 403,
      code: 'AUTH_ERROR',
      message:
        'AI service authentication failed. Please check or select a valid Gemini API key in Settings > Secrets.',
      isRateLimited: false,
      isRetryable: false,
    };
  }

  // 404 Model Not Found
  if (statusFromErr === 404 || statusText === 'NOT_FOUND') {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message: 'The requested AI model is currently unavailable. Please try again shortly.',
      isRateLimited: false,
      isRetryable: false,
    };
  }

  // 503 / 504 / Transient overload or network error
  if (
    statusFromErr === 503 ||
    statusFromErr === 504 ||
    statusText === 'UNAVAILABLE' ||
    statusText === 'DEADLINE_EXCEEDED' ||
    combinedLower.includes('overloaded') ||
    combinedLower.includes('unavailable') ||
    combinedLower.includes('fetch failed') ||
    combinedLower.includes('econnreset')
  ) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      message:
        'The AI service is momentarily busy. Please wait a few seconds and try again.',
      retryAfterSeconds: 5,
      isRateLimited: false,
      isRetryable: true,
    };
  }

  // Clean human-readable fallback (never leak raw JSON blobs to the UI)
  const cleanText =
    innerMessage && !innerMessage.trim().startsWith('{') && innerMessage.length <= 220
      ? innerMessage
      : fallbackMessage;

  return {
    status: statusFromErr >= 400 && statusFromErr < 600 ? statusFromErr : 500,
    code: statusText || 'AI_ERROR',
    message: cleanText,
    isRateLimited: false,
    isRetryable: statusFromErr >= 500,
  };
}

export function formatClientApiError(rawError: unknown, fallbackMessage?: string): {
  message: string;
  retryAfterSeconds?: number;
} {
  const parsed = parseGeminiApiError(rawError, fallbackMessage);
  return {
    message: parsed.message,
    retryAfterSeconds: parsed.retryAfterSeconds,
  };
}
