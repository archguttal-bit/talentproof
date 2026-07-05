interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}, 60_000);

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}

export function checkRateLimitMulti(
  keys: { key: string; limit: number; windowMs: number }[]
): { allowed: boolean; remaining: number; resetAt: number; reason?: string } {
  for (const { key, limit, windowMs } of keys) {
    const result = checkRateLimit(key, limit, windowMs);
    if (!result.allowed) {
      return { ...result, reason: `Rate limit exceeded for ${key}` };
    }
  }
  const last = checkRateLimit(keys[0].key, keys[0].limit, keys[0].windowMs);
  return { allowed: true, remaining: last.remaining, resetAt: last.resetAt };
}
