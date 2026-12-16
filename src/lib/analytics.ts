import { dbAll, dbRun } from "./db";
import type { AnalyticsSummary, DailyPoint, SourceCount, TopLink } from "./types";

const DAY = 24 * 60 * 60 * 1000;

function isoDay(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export async function recordEvent(input: {
  userId: string;
  type: "view" | "click";
  linkId?: string | null;
  referrerHost?: string | null;
}): Promise<void> {
  await dbRun(
    "INSERT INTO events (user_id, link_id, type, referrer_host, created_at) VALUES (?, ?, ?, ?, ?)",
    [input.userId, input.linkId ?? null, input.type, input.referrerHost ?? null, Date.now()],
  );
}

export async function getAnalytics(userId: string, days: number): Promise<AnalyticsSummary> {
  const safeDays = Math.min(Math.max(Math.trunc(days), 1), 365);
  const todayStart = Math.floor(Date.now() / DAY) * DAY;
  const start = todayStart - (safeDays - 1) * DAY;

  const totals = await dbAll<{ type: string; n: number }>(
    "SELECT type, COUNT(*) AS n FROM events WHERE user_id = ? AND created_at >= ? GROUP BY type",
    [userId, start],
  );
  const views = Number(totals.find((row) => row.type === "view")?.n ?? 0);
  const clicks = Number(totals.find((row) => row.type === "click")?.n ?? 0);

  const dailyRows = await dbAll<{ day: string; type: string; n: number }>(
    `SELECT strftime('%Y-%m-%d', created_at / 1000, 'unixepoch') AS day, type, COUNT(*) AS n
     FROM events WHERE user_id = ? AND created_at >= ? GROUP BY day, type`,
    [userId, start],
  );

  const byDay = new Map<string, DailyPoint>();
  for (let index = 0; index < safeDays; index += 1) {
    const date = isoDay(start + index * DAY);
    byDay.set(date, { date, views: 0, clicks: 0 });
  }
  for (const row of dailyRows) {
    const point = byDay.get(row.day);
    if (!point) continue;
    if (row.type === "view") point.views = Number(row.n);
    if (row.type === "click") point.clicks = Number(row.n);
  }

  const linkRows = await dbAll<{ id: string; title: string; kind: string; clicks: number }>(
    `SELECT l.id, l.title, l.kind, COUNT(e.id) AS clicks
     FROM links l
     LEFT JOIN events e ON e.link_id = l.id AND e.type = 'click' AND e.created_at >= ?
     WHERE l.user_id = ?
     GROUP BY l.id, l.title, l.kind
     ORDER BY clicks DESC, l.position ASC
     LIMIT 50`,
    [start, userId],
  );
  const topLinks: TopLink[] = linkRows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    kind: row.kind as TopLink["kind"],
    clicks: Number(row.clicks),
  }));

  const sourceRows = await dbAll<{ source: string; clicks: number }>(
    `SELECT COALESCE(referrer_host, 'Direct / unknown') AS source, COUNT(*) AS clicks
     FROM events
     WHERE user_id = ? AND type = 'click' AND created_at >= ?
     GROUP BY referrer_host
     ORDER BY clicks DESC
     LIMIT 10`,
    [userId, start],
  );
  const sources: SourceCount[] = sourceRows.map((row) => ({
    source: String(row.source),
    clicks: Number(row.clicks),
  }));

  return {
    days: safeDays,
    views,
    clicks,
    ctr: views > 0 ? Math.round((clicks / views) * 1000) / 10 : 0,
    daily: [...byDay.values()],
    topLinks,
    sources,
  };
}

export async function listRecentRawEvents(userId: string, since: number): Promise<
  { type: string; link_id: string | null; referrer_host: string | null; created_at: number }[]
> {
  return dbAll(
    "SELECT type, link_id, referrer_host, created_at FROM events WHERE user_id = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 50000",
    [userId, since],
  );
}

export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  // Stop spreadsheet apps from treating user-controlled text as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
