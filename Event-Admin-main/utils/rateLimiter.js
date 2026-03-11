const attempts = new Map();

const pruneIfExpired = (entry, now) => {
  if (!entry) return null;
  if (entry.resetAt <= now) {
    attempts.delete(entry.key);
    return null;
  }
  return entry;
};

export const checkRateLimit = ({
  key,
  limit = 5,
  windowMs = 10 * 60 * 1000,
}) => {
  const now = Date.now();
  const current = pruneIfExpired(attempts.get(key), now);

  if (!current) {
    attempts.set(key, { key, count: 0, resetAt: now + windowMs });
    return { allowed: true, remaining: limit };
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfterMs: current.resetAt - now };
  }

  return { allowed: true, remaining: limit - current.count };
};

export const registerRateLimitFailure = ({
  key,
  windowMs = 10 * 60 * 1000,
}) => {
  const now = Date.now();
  const current = pruneIfExpired(attempts.get(key), now);

  if (!current) {
    attempts.set(key, { key, count: 1, resetAt: now + windowMs });
    return;
  }

  current.count += 1;
  attempts.set(key, current);
};

export const clearRateLimit = (key) => {
  attempts.delete(key);
};
