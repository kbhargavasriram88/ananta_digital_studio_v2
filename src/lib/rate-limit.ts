import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

const memoryBuckets = new Map<string, number[]>();

let upstashRedis: Redis | null = null;
const upstashLimiters = new Map<string, Ratelimit>();

function getUpstashLimiter(prefix: string, limit: number, windowSeconds: number): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  if (!upstashRedis) {
    upstashRedis = new Redis({ url, token });
  }
  const key = `${prefix}:${limit}:${windowSeconds}`;
  let limiter = upstashLimiters.get(key);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: upstashRedis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: `anantha_${prefix}`,
    });
    upstashLimiters.set(key, limiter);
  }
  return limiter;
}

export async function checkRateLimit(
  prefix: string,
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const upstash = getUpstashLimiter(prefix, limit, windowSeconds);
  if (upstash) {
    const res = await upstash.limit(identifier);
    const retryAfter = Math.max(1, Math.ceil((res.reset - Date.now()) / 1000));
    return {
      allowed: res.success,
      remaining: res.remaining,
      retryAfterSeconds: res.success ? 0 : retryAfter,
    };
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucketKey = `${prefix}:${identifier}`;
  const existing = (memoryBuckets.get(bucketKey) ?? []).filter((ts) => now - ts < windowMs);

  if (existing.length >= limit) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    memoryBuckets.set(bucketKey, existing);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.push(now);
  memoryBuckets.set(bucketKey, existing);

  if (memoryBuckets.size > 5000) {
    const firstKey = memoryBuckets.keys().next().value;
    if (firstKey) memoryBuckets.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.length),
    retryAfterSeconds: 0,
  };
}
