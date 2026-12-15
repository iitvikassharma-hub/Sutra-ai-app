import test from 'node:test';
import assert from 'node:assert/strict';
import { formatClientApiError, parseGeminiApiError } from './aiError';
import { RequestCache, runWithModelFallback } from './geminiResilience';

const REAL_429_RAW_JSON = JSON.stringify({
  error: {
    code: 429,
    message:
      'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits.\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 5, model: gemini-4-hydrogen, description: Generate content requests per minute limit exceeded on Free Tier.\nPlease retry in 53.181276055s.',
    status: 'RESOURCE_EXHAUSTED',
    details: [
      {
        '@type': 'type.googleapis.com/google.rpc.RetryInfo',
        retryDelay: '53s',
      },
    ],
  },
});

test('parseGeminiApiError converts raw 429 JSON error into clean message with retryAfterSeconds', () => {
  const err = Object.assign(new Error(REAL_429_RAW_JSON), { status: 429 });
  const parsed = parseGeminiApiError(err);

  assert.equal(parsed.status, 429);
  assert.equal(parsed.code, 'RESOURCE_EXHAUSTED');
  assert.equal(parsed.isRateLimited, true);
  assert.equal(parsed.isRetryable, true);
  assert.equal(parsed.retryAfterSeconds, 53);
  assert.equal(parsed.message.includes('{'), false);
  assert.match(parsed.message, /free tier/i);
  assert.match(parsed.message, /53 seconds/i);
  assert.match(parsed.message, /Settings > Secrets/i);
});

test('formatClientApiError defensively parses raw JSON strings from older or proxy responses', () => {
  const formatted = formatClientApiError(REAL_429_RAW_JSON);
  assert.equal(formatted.retryAfterSeconds, 53);
  assert.equal(formatted.message.includes('{'), false);
  assert.match(formatted.message, /Settings > Secrets/i);
});

test('parseGeminiApiError handles auth/key errors cleanly', () => {
  const parsed = parseGeminiApiError(
    Object.assign(new Error('PERMISSION_DENIED: API key not valid'), { status: 403 })
  );
  assert.equal(parsed.status, 403);
  assert.equal(parsed.code, 'AUTH_ERROR');
  assert.equal(parsed.isRetryable, false);
  assert.match(parsed.message, /Settings > Secrets/i);
});

test('runWithModelFallback immediately falls back to secondary Gemini model on 429', async () => {
  const calls: string[] = [];
  const result = await runWithModelFallback(
    [
      {
        model: 'gemini-4-hydrogen',
        run: async () => {
          calls.push('gemini-4-hydrogen');
          throw Object.assign(new Error(REAL_429_RAW_JSON), { status: 429 });
        },
      },
      {
        model: 'gemini-3.5-flash-lite',
        run: async () => {
          calls.push('gemini-3.5-flash-lite');
          return '{"ok":true}';
        },
      },
    ],
    { sleep: async () => {} }
  );

  assert.deepEqual(calls, ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);
  assert.equal(result.modelUsed, 'gemini-3.5-flash-lite');
  assert.equal(result.text, '{"ok":true}');
});

test('runWithModelFallback retries transient 503 errors with backoff before succeeding', async () => {
  let primaryTries = 0;
  const delays: number[] = [];

  const result = await runWithModelFallback(
    [
      {
        model: 'gemini-4-hydrogen',
        run: async () => {
          primaryTries += 1;
          if (primaryTries === 1) {
            throw Object.assign(new Error('Service UNAVAILABLE'), { status: 503 });
          }
          return 'recovered';
        },
      },
    ],
    {
      maxTransientRetries: 1,
      baseDelayMs: 250,
      sleep: async (ms) => {
        delays.push(ms);
      },
    }
  );

  assert.equal(primaryTries, 2);
  assert.deepEqual(delays, [250]);
  assert.equal(result.text, 'recovered');
});

test('RequestCache deduplicates concurrent identical requests and serves cache hits', async () => {
  const cache = new RequestCache<string>({ ttlMs: 60_000 });
  let computeCount = 0;

  const compute = async () => {
    computeCount += 1;
    await new Promise((r) => setTimeout(r, 20));
    return `val-${computeCount}`;
  };

  const [a, b] = await Promise.all([
    cache.getOrCompute('key-1', compute),
    cache.getOrCompute('key-1', compute),
  ]);
  const c = await cache.getOrCompute('key-1', compute);
  const d = await cache.getOrCompute('key-1', compute, { forceRefresh: true });

  assert.equal(a.value, 'val-1');
  assert.equal(b.value, 'val-1');
  assert.equal(c.value, 'val-1');
  assert.equal(c.cached, true);
  assert.equal(d.value, 'val-2');
  assert.equal(computeCount, 2);
});
