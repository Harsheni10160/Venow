import "server-only";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();

const MAX_BUCKET_KEYS = 2000;

function pruneBuckets(now: number, windowMs: number) {
  if (buckets.size < MAX_BUCKET_KEYS) return;
  for (const [key, entry] of buckets.entries()) {
    const active = entry.timestamps.filter((ts) => now - ts < windowMs);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Lightweight in-memory sliding-window rate limiter to mitigate credential
 * stuffing and token brute-forcing per process instance.
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneBuckets(now, windowMs);

  const existing = buckets.get(key);
  const recent = existing
    ? existing.timestamps.filter((ts) => now - ts < windowMs)
    : [];

  if (recent.length >= maxAttempts) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    buckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - recent.length),
    retryAfterSeconds: 0,
  };
}

