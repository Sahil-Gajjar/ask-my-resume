const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

/**
 * Basic per-visitor limit, held in memory. Each server instance counts
 * separately, so Gemini's own quota is still the final limit.
 */
export function isRateLimited(request: Request, action: string, perMinute: number) {
  const now = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${action}:${ip}`;

  if (hits.size > 5_000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] > WINDOW_MS) hits.delete(k);
  }

  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= perMinute) return true;
  hits.set(key, [...recent, now]);
  return false;
}
