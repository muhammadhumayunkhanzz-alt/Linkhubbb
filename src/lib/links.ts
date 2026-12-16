import { dbAll, dbOne, dbRun, getDb } from "./db";
import { AppError } from "./errors";
import { FREE_LINK_LIMIT, PREMIUM_LINK_LIMIT } from "./site";
import type { LinkInput, LinkItem, LinkKind, Plan } from "./types";
import { getUserById } from "./users";

type Row = Record<string, unknown>;

function mapLink(row: Row): LinkItem {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    kind: String(row.kind) as LinkKind,
    title: String(row.title),
    url: String(row.url),
    description: String(row.description ?? ""),
    position: Number(row.position ?? 0),
    isActive: Boolean(row.is_active),
    startsAt: row.starts_at === null || row.starts_at === undefined ? null : Number(row.starts_at),
    endsAt: row.ends_at === null || row.ends_at === undefined ? null : Number(row.ends_at),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

export async function listLinks(userId: string): Promise<LinkItem[]> {
  const rows = await dbAll<Row>("SELECT * FROM links WHERE user_id = ? ORDER BY position ASC, created_at ASC", [
    userId,
  ]);
  return rows.map(mapLink);
}

export async function getLinkForUser(id: string, userId: string): Promise<LinkItem | null> {
  const row = await dbOne<Row>("SELECT * FROM links WHERE id = ? AND user_id = ? LIMIT 1", [id, userId]);
  return row ? mapLink(row) : null;
}

export async function getLinkById(id: string): Promise<LinkItem | null> {
  const row = await dbOne<Row>("SELECT * FROM links WHERE id = ? LIMIT 1", [id]);
  return row ? mapLink(row) : null;
}

export function isLinkLive(link: LinkItem, now = Date.now()): boolean {
  if (!link.isActive) return false;
  if (link.startsAt !== null && link.startsAt > now) return false;
  if (link.endsAt !== null && link.endsAt <= now) return false;
  return true;
}

export async function listVisibleLinks(userId: string): Promise<LinkItem[]> {
  const now = Date.now();
  const rows = await dbAll<Row>(
    `SELECT * FROM links
     WHERE user_id = ? AND is_active = 1
       AND (starts_at IS NULL OR starts_at <= ?)
       AND (ends_at IS NULL OR ends_at > ?)
     ORDER BY position ASC, created_at ASC`,
    [userId, now, now],
  );
  return rows.map(mapLink);
}

export async function createLink(userId: string, plan: Plan, input: LinkInput): Promise<LinkItem> {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    // Re-read the plan inside the transaction so the free link limit is always
    // enforced against the account's current plan.
    const userRes = await tx.execute({
      sql: "SELECT plan FROM users WHERE id = ?",
      args: [userId],
    });
    const userRow = userRes.rows[0];
    if (!userRow) throw new AppError(404, "Account not found.");
    const premium = userRow.plan === "premium";
    const limit = premium ? PREMIUM_LINK_LIMIT : FREE_LINK_LIMIT;

    const countRes = await tx.execute({
      sql: "SELECT COUNT(*) AS n, COALESCE(MAX(position), -1) AS max_pos FROM links WHERE user_id = ?",
      args: [userId],
    });
    const count = Number(countRes.rows[0]?.n ?? 0);
    if (count >= limit) {
      throw new AppError(
        402,
        premium
          ? `You have reached the ${PREMIUM_LINK_LIMIT}-link limit.`
          : `The free plan includes ${FREE_LINK_LIMIT} links. Upgrade to Premium for up to ${PREMIUM_LINK_LIMIT}.`,
      );
    }

    const now = Date.now();
    const id = crypto.randomUUID();
    await tx.execute({
      sql: `INSERT INTO links (id, user_id, kind, title, url, description, position, is_active, starts_at, ends_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        userId,
        input.kind,
        input.title,
        input.url,
        input.description,
        Number(countRes.rows[0]?.max_pos ?? -1) + 1,
        input.isActive ? 1 : 0,
        input.startsAt,
        input.endsAt,
        now,
        now,
      ],
    });
    await tx.commit();
    return {
      id,
      userId,
      ...input,
      position: Number(countRes.rows[0]?.max_pos ?? -1) + 1,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function updateLink(userId: string, id: string, input: LinkInput): Promise<LinkItem> {
  const existing = await getLinkForUser(id, userId);
  if (!existing) throw new AppError(404, "That link could not be found.");

  const now = Date.now();
  await dbRun(
    `UPDATE links SET kind = ?, title = ?, url = ?, description = ?, is_active = ?, starts_at = ?, ends_at = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`,
    [
      input.kind,
      input.title,
      input.url,
      input.description,
      input.isActive ? 1 : 0,
      input.startsAt,
      input.endsAt,
      now,
      id,
      userId,
    ],
  );
  return { ...existing, ...input, updatedAt: now };
}

export async function deleteLink(userId: string, id: string): Promise<void> {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const existing = await tx.execute({
      sql: "SELECT id FROM links WHERE id = ? AND user_id = ? LIMIT 1",
      args: [id, userId],
    });
    if (!existing.rows.length) throw new AppError(404, "That link could not be found.");
    await tx.execute({ sql: "DELETE FROM events WHERE link_id = ?", args: [id] });
    await tx.execute({ sql: "DELETE FROM links WHERE id = ? AND user_id = ?", args: [id, userId] });
    await tx.commit();
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function reorderLinks(userId: string, ids: string[]): Promise<void> {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const existing = await tx.execute({ sql: "SELECT id FROM links WHERE user_id = ?", args: [userId] });
    const existingIds = existing.rows.map((row) => String(row.id));
    const unique = new Set(ids);
    if (unique.size !== ids.length || ids.length !== existingIds.length || ids.some((id) => !existingIds.includes(id))) {
      throw new AppError(400, "Your link list changed. Refresh and try again.");
    }
    for (let index = 0; index < ids.length; index += 1) {
      await tx.execute({
        sql: "UPDATE links SET position = ?, updated_at = ? WHERE id = ? AND user_id = ?",
        args: [index, Date.now(), ids[index], userId],
      });
    }
    await tx.commit();
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function countActiveLinks(userId: string): Promise<number> {
  const row = await dbOne<{ n: number }>("SELECT COUNT(*) AS n FROM links WHERE user_id = ?", [userId]);
  return Number(row?.n ?? 0);
}

export async function getOwnerPlan(userId: string): Promise<Plan> {
  const user = await getUserById(userId);
  return user?.plan ?? "free";
}
