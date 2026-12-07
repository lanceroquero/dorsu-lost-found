// Simple in-memory limiter. Fine for one server (your demo / localhost).
// On serverless hosting each instance has its own memory, so it is best-effort there.

type Entry = { count: number; start: number; lockedUntil: number };
const store = new Map<string, Entry>();

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

function sweep() {
  if (store.size < 500) return;
  const now = Date.now();
  store.forEach((v, k) => now - v.start > 3600000 && v.lockedUntil < now && store.delete(k));
}

/** Count every call. Blocks after `max` calls within `windowMs`. */
export function rateLimit(key: string, max: number, windowMs: number) {
  sweep();
  const now = Date.now();
  let e = store.get(key);
  if (!e || now - e.start > windowMs) e = { count: 0, start: now, lockedUntil: 0 };
  e.count++;
  store.set(key, e);
  return e.count > max
    ? { allowed: false, retryAfter: Math.ceil((e.start + windowMs - now) / 1000) }
    : { allowed: true, retryAfter: 0 };
}

const MAX_FAILS = 5;
const WINDOW = 15 * 60 * 1000;
const LOCK = 5 * 60 * 1000;

/** Seconds left on a login lock (0 = not locked) */
export function lockRemaining(key: string) {
  const e = store.get(key);
  return e && e.lockedUntil > Date.now() ? Math.ceil((e.lockedUntil - Date.now()) / 1000) : 0;
}

export function recordFail(key: string) {
  const now = Date.now();
  let e = store.get(key);
  if (!e || now - e.start > WINDOW) e = { count: 0, start: now, lockedUntil: 0 };
  e.count++;
  if (e.count >= MAX_FAILS) e.lockedUntil = now + LOCK;
  store.set(key, e);
  return Math.max(0, MAX_FAILS - e.count);
}

export const clearFails = (key: string) => store.delete(key);
