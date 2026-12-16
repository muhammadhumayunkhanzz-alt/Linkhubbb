import { dbAll, dbOne, dbRun, getDb } from "./db";
import { AppError, isUniqueConstraintError } from "./errors";
import type {
  ButtonStyle,
  PageLayout,
  Plan,
  PublicProfileCard,
  ThemeName,
  User,
} from "./types";
import type { PageSettingsInput, ProfileInput } from "./validation";
import { FREE_BUTTON_STYLES, FREE_LAYOUTS, FREE_THEME_IDS } from "./options";

type Row = Record<string, unknown>;

export interface UserWithPassword extends User {
  passwordHash: string;
}

function asNumber(value: unknown): number {
  return Number(value ?? 0);
}

function asNullableNumber(value: unknown): number | null {
  return value === null || value === undefined ? null : Number(value);
}

export function mapUser(row: Row): User {
  const premiumUntil = asNullableNumber(row.premium_until);
  // Premium is a once-off, permanent unlock: the plan flag is the source of truth.
  const isPremium = row.plan === "premium";
  const plan: Plan = isPremium ? "premium" : "free";

  const theme = String(row.theme) as ThemeName;
  const buttonStyle = String(row.button_style) as ButtonStyle;
  const pageLayout = String(row.page_layout) as PageLayout;

  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    username: String(row.username),
    bio: String(row.bio ?? ""),
    avatarUrl: String(row.avatar_url ?? ""),
    plan,
    premiumUntil,
    theme: isPremium || FREE_THEME_IDS.includes(theme) ? theme : "cobalt",
    buttonStyle: isPremium || FREE_BUTTON_STYLES.includes(buttonStyle) ? buttonStyle : "rounded",
    pageLayout: isPremium || FREE_LAYOUTS.includes(pageLayout) ? pageLayout : "classic",
    seoTitle: String(row.seo_title ?? ""),
    seoDescription: String(row.seo_description ?? ""),
    hideBranding: isPremium ? Boolean(row.hide_branding) : false,
    collectEmails: isPremium ? Boolean(row.collect_emails) : false,
    emailHeadline: isPremium ? String(row.email_headline ?? "") : "",
    isPublished: Boolean(row.is_published),
    isIndexable: Boolean(row.is_indexable),
    createdAt: asNumber(row.created_at),
    updatedAt: asNumber(row.updated_at),
  };
}

export async function getUserById(id: string): Promise<User | null> {
  const row = await dbOne<Row>("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return row ? mapUser(row) : null;
}

export async function getUserByUsername(username: string): Promise<User | null> {
  const row = await dbOne<Row>("SELECT * FROM users WHERE username = ? LIMIT 1", [username.toLowerCase()]);
  return row ? mapUser(row) : null;
}

export async function getUserForLogin(email: string): Promise<UserWithPassword | null> {
  const row = await dbOne<Row>("SELECT * FROM users WHERE email = ? LIMIT 1", [email.toLowerCase()]);
  if (!row) return null;
  return { ...mapUser(row), passwordHash: String(row.password_hash) };
}

export async function getPasswordHash(userId: string): Promise<string | null> {
  const row = await dbOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", [userId]);
  return row?.password_hash ?? null;
}

export async function createUser(input: {
  name: string;
  username: string;
  email: string;
  passwordHash: string;
}): Promise<User> {
  const now = Date.now();
  const id = crypto.randomUUID();
  try {
    await dbRun(
      `INSERT INTO users (id, email, password_hash, name, username, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, input.email, input.passwordHash, input.name, input.username, now, now],
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError(409, "That email or username is already in use. Try signing in or pick another username.");
    }
    throw error;
  }
  const user = await getUserById(id);
  if (!user) throw new Error("User could not be created.");
  return user;
}

export async function updateProfile(userId: string, input: ProfileInput): Promise<User> {
  const clash = await dbOne<{ id: string }>(
    "SELECT id FROM users WHERE username = ? AND id != ? LIMIT 1",
    [input.username, userId],
  );
  if (clash) throw new AppError(409, "That username is already taken. Try another.");

  try {
    await dbRun(
      `UPDATE users SET name = ?, username = ?, bio = ?, avatar_url = ?, updated_at = ?
       WHERE id = ?`,
      [input.name, input.username, input.bio, input.avatarUrl, Date.now(), userId],
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new AppError(409, "That username is already taken. Try another.");
    throw error;
  }
  const user = await getUserById(userId);
  if (!user) throw new AppError(404, "Account not found.");
  return user;
}

export async function updatePageSettings(userId: string, input: PageSettingsInput): Promise<User> {
  await dbRun(
    `UPDATE users SET theme = ?, button_style = ?, page_layout = ?, seo_title = ?, seo_description = ?,
       hide_branding = ?, is_published = ?, is_indexable = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.theme,
      input.buttonStyle,
      input.pageLayout,
      input.seoTitle,
      input.seoDescription,
      input.hideBranding ? 1 : 0,
      input.isPublished ? 1 : 0,
      input.isIndexable ? 1 : 0,
      Date.now(),
      userId,
    ],
  );
  const user = await getUserById(userId);
  if (!user) throw new AppError(404, "Account not found.");
  return user;
}

export async function updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
  await dbRun("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", [passwordHash, Date.now(), userId]);
}

export async function listPublicProfiles(limit = 24): Promise<PublicProfileCard[]> {
  const rows = await dbAll<Row>(
    `SELECT u.username, u.name, u.bio, u.avatar_url, u.updated_at,
            (SELECT COUNT(*) FROM links l WHERE l.user_id = u.id AND l.is_active = 1) AS link_count
     FROM users u
     WHERE u.is_published = 1 AND u.is_indexable = 1
     ORDER BY u.updated_at DESC
     LIMIT ?`,
    [limit],
  );
  return rows.map((row) => ({
    username: String(row.username),
    name: String(row.name),
    bio: String(row.bio ?? ""),
    avatarUrl: String(row.avatar_url ?? ""),
    linkCount: asNumber(row.link_count),
    updatedAt: asNumber(row.updated_at),
  }));
}

export async function listSitemapProfiles(): Promise<{ username: string; updatedAt: number }[]> {
  const rows = await dbAll<{ username: string; updated_at: number }>(
    `SELECT username, updated_at FROM users
     WHERE is_published = 1 AND is_indexable = 1
     ORDER BY updated_at DESC LIMIT 5000`,
  );
  return rows.map((row) => ({ username: row.username, updatedAt: Number(row.updated_at) }));
}

export async function deleteUserAccount(userId: string): Promise<void> {
  const db = await getDb();
  const statements = [
    { sql: "DELETE FROM leads WHERE user_id = ?", args: [userId] },
    { sql: "DELETE FROM events WHERE user_id = ?", args: [userId] },
    { sql: "DELETE FROM payments WHERE user_id = ?", args: [userId] },
    { sql: "DELETE FROM links WHERE user_id = ?", args: [userId] },
    { sql: "DELETE FROM sessions WHERE user_id = ?", args: [userId] },
    { sql: "DELETE FROM users WHERE id = ?", args: [userId] },
  ];
  const tx = await db.transaction("write");
  try {
    for (const statement of statements) await tx.execute(statement);
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}
