import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

const rateMap = new Map<string, { count: number; resetAt: number }>();

let _redisLimiter: Ratelimit | null = null;

function getRedisLimiter(): Ratelimit | null {
  if (_redisLimiter) return _redisLimiter;
  const redis = getRedis();
  if (!redis) return null;
  _redisLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "60 s"),
    analytics: true,
    prefix: "ratelimit:chat",
  });
  return _redisLimiter;
}

function memoryRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count };
}

export async function rateLimit(
  key: string,
  maxRequests: number = 30,
  windowMs: number = 60_000
): Promise<{ allowed: boolean; remaining: number }> {
  const redisLimiter = getRedisLimiter();

  if (redisLimiter) {
    try {
      const result = await redisLimiter.limit(key);
      return { allowed: result.success, remaining: result.remaining };
    } catch {
      _redisLimiter = null;
      return memoryRateLimit(key, maxRequests, windowMs);
    }
  }

  return memoryRateLimit(key, maxRequests, windowMs);
}
