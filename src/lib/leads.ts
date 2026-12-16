import { randomUUID } from "node:crypto";
import { dbAll, dbOne, dbRun } from "./db";
import { AppError } from "./errors";
import type { Lead, LeadSummary } from "./types";
import type { LeadSettingsInput } from "./validation";

const DAY = 24 * 60 * 60 * 1000;
/** Generous ceiling for a single page's email list. */
export const MAX_LEADS_PER_PAGE = 5000;

type Row = Record<string, unknown>;

function mapLead(row: Row): Lead {
  return {
    id: String(row.id),
    email: String(row.email),
    createdAt: Number(row.created_at ?? 0),
  };
}

export async function listLeads(userId: string, limit = 500): Promise<Lead[]> {
  const rows = await dbAll<Row>(
    "SELECT id, email, created_at FROM leads WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
    [userId, limit],
  );
  return rows.map(mapLead);
}

export async function getLeadSummary(userId: string): Promise<LeadSummary> {
  const now = Date.now();
  const row = await dbOne<Row>(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS week,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS month,
            MAX(created_at) AS latest
     FROM leads WHERE user_id = ?`,
    [now - 7 * DAY, now - 30 * DAY, userId],
  );
  const latest = row?.latest === null || row?.latest === undefined ? null : Number(row.latest);
  return {
    total: Number(row?.total ?? 0),
    last7Days: Number(row?.week ?? 0),
    last30Days: Number(row?.month ?? 0),
    latestAt: latest,
  };
}

/** Adds an email to a page's list. Duplicate signups are ignored quietly. */
export async function addLead(userId: string, email: string): Promise<{ created: boolean }> {
  const total = await dbOne<{ n: number }>("SELECT COUNT(*) AS n FROM leads WHERE user_id = ?", [userId]);
  if (Number(total?.n ?? 0) >= MAX_LEADS_PER_PAGE) {
    throw new AppError(400, "This page's signup list is full right now.");
  }
  const result = await dbRun(
    `INSERT INTO leads (id, user_id, email, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, email) DO NOTHING`,
    [randomUUID(), userId, email, Date.now()],
  );
  return { created: Number(result.rowsAffected ?? 0) > 0 };
}

export async function deleteLead(userId: string, leadId: string): Promise<boolean> {
  const result = await dbRun("DELETE FROM leads WHERE id = ? AND user_id = ?", [leadId, userId]);
  return Number(result.rowsAffected ?? 0) > 0;
}

export async function updateLeadSettings(userId: string, input: LeadSettingsInput): Promise<void> {
  await dbRun("UPDATE users SET collect_emails = ?, email_headline = ?, updated_at = ? WHERE id = ?", [
    input.collectEmails ? 1 : 0,
    input.emailHeadline,
    Date.now(),
    userId,
  ]);
}
