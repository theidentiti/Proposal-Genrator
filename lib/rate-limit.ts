import "server-only";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory, per-process. This genuinely rate-limits a traditional
// persistent server (`next start` on a single machine, which is what
// this project runs on today). It does NOT rate-limit correctly across
// multiple serverless function instances -- each instance gets its own
// memory and its own independent counters, so on a platform like Vercel
// this provides much weaker protection than it looks like it does. A
// real production deployment needs a shared store (Upstash Redis is the
// standard choice in the Vercel ecosystem) for this to actually hold
// across instances. Flagged rather than silently assumed to work
// everywhere -- revisit before shipping to a serverless target.
const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function rateLimit(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor ? (forwardedFor.split(",")[0]?.trim() ?? "unknown") : "unknown";
}
