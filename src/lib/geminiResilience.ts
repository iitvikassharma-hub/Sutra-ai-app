import { parseGeminiApiError } from './aiError';

export interface TtlCacheOptions {
  ttlMs: number;
  maxEntries?: number;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class RequestCache<T = unknown> {
  private readonly store = new Map<string, CacheEntry<T>>();
  private readonly inflight = new Map<string, Promise<T>>();
  private readonly ttlMs: number;
  private readonly maxEntries: number;

  constructor(options: TtlCacheOptions) {
    this.ttlMs = options.ttlMs;
    this.maxEntries = options.maxEntries ?? 120;
  }

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  async getOrCompute(
    key: string,
    compute: () => Promise<T>,
    options?: { forceRefresh?: boolean }
  ): Promise<{ value: T; cached: boolean }> {
    if (!options?.forceRefresh) {
      const cached = this.get(key);
      if (cached !== undefined) {
        return { value: cached, cached: true };
      }

      const existing = this.inflight.get(key);
      if (existing) {
        const value = await existing;
        return { value, cached: false };
      }
    }

    const promise = compute()
      .then((result) => {
        this.set(key, result);
        return result;
      })
      .finally(() => {
        this.inflight.delete(key);
      });

    this.inflight.set(key, promise);
    const value = await promise;
    return { value, cached: false };
  }
}

export interface ResilientModelAttempt {
  model: string;
  run: () => Promise<string>;
}

export interface ResilientRunOptions {
  maxTransientRetries?: number;
  baseDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Executes a prioritized list of Gemini model calls.
 * - Retries transient 5xx/503 errors with exponential backoff.
 * - On 429 RESOURCE_EXHAUSTED (e.g., hitting the 5 RPM free-tier limit on gemini-4-hydrogen),
 *   immediately fails over to the next free-tier Gemini model in the chain (e.g., gemini-3.5-flash-lite).
 * - Never fabricates or mocks model outputs; if all attempts fail, throws the final upstream error.
 */
export async function runWithModelFallback(
  attempts: ResilientModelAttempt[],
  options: ResilientRunOptions = {}
): Promise<{ text: string; modelUsed: string }> {
  const maxTransientRetries = options.maxTransientRetries ?? 1;
  const baseDelayMs = options.baseDelayMs ?? 800;
  const sleep = options.sleep ?? defaultSleep;

  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];

    for (let retry = 0; retry <= maxTransientRetries; retry++) {
      try {
        const text = await attempt.run();
        return { text, modelUsed: attempt.model };
      } catch (err) {
        lastError = err;
        const parsed = parseGeminiApiError(err);

        // On rate limit (429), immediately try the next fallback model if available
        if (parsed.isRateLimited) {
          if (i < attempts.length - 1) {
            break;
          }
          throw err;
        }

        // On transient 5xx/network error, retry with exponential backoff before failing over
        if (parsed.isRetryable && retry < maxTransientRetries) {
          const delay = baseDelayMs * Math.pow(2, retry);
          await sleep(delay);
          continue;
        }

        // Non-retryable error (auth, bad request): stop immediately
        if (!parsed.isRetryable) {
          throw err;
        }
      }
    }
  }

  throw lastError;
}
