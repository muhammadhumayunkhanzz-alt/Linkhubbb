import { createHash } from "node:crypto";
import { dbOne } from "./db";
import { AppError } from "./errors";

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function rateKey(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 40);
}

/**
 * Fixed-window limiter backed by the database so limits work across Vercel
 * function instances. Only a hash of the identifier is stored.
 */
export async function enforceRateLimit(key: string, limit: number, windowSeconds: number): Promise<void> {
  const now = Date.now();
  const resetAt = now + windowSeconds * 1000;
  const hashed = rateKey(key);
  const row = await dbOne<{ count: number; reset_at: number }>(
    `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN reset_at <= ? THEN 1 ELSE count + 1 END,
       reset_at = CASE WHEN reset_at <= ? THEN ? ELSE reset_at END
     RETURNING count, reset_at`,
    [hashed, resetAt, now, now, resetAt],
  );
  if (Number(row?.count ?? 0) > limit) {
    throw new AppError(429, "Too many attempts. Please wait a few minutes and try again.");
  }
}

export async function clearRateLimit(key: string): Promise<void> {
  // Best-effort cleanup is handled by the fixed window; nothing to do.
  void key;
}
