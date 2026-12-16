import path from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client";

const globalForDb = globalThis as unknown as { __linkhubDb?: Promise<Client> };

function databaseConfig(): { url: string; authToken?: string } {
  const url = (process.env.TURSO_DATABASE_URL || "").trim();
  const authToken = (process.env.TURSO_AUTH_TOKEN || "").trim();

  if (url) return { url, authToken: authToken || undefined };

  if (process.env.VERCEL) {
    throw new Error(
      "Linkhub database is not configured. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to the Vercel project.",
    );
  }

  return { url: `file:${path.join(process.cwd(), "local.db")}` };
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    bio TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '',
    plan TEXT NOT NULL DEFAULT 'free',
    premium_until INTEGER,
    theme TEXT NOT NULL DEFAULT 'cobalt',
    button_style TEXT NOT NULL DEFAULT 'rounded',
    page_layout TEXT NOT NULL DEFAULT 'classic',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    hide_branding INTEGER NOT NULL DEFAULT 0,
    collect_emails INTEGER NOT NULL DEFAULT 0,
    email_headline TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1,
    is_indexable INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'link',
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    starts_at INTEGER,
    ends_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    link_id TEXT,
    type TEXT NOT NULL,
    referrer_host TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'ZAR',
    status TEXT NOT NULL DEFAULT 'pending',
    pf_payment_id TEXT,
    pf_token TEXT,
    period_start INTEGER,
    period_end INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE(user_id, email)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_user_created ON leads(user_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)`,
  `CREATE INDEX IF NOT EXISTS idx_links_user_position ON links(user_id, position)`,
  `CREATE INDEX IF NOT EXISTS idx_events_user_created ON events(user_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_events_link ON events(link_id, type, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id, created_at)`,
];

async function initialise(): Promise<Client> {
  const config = databaseConfig();
  const client = createClient({
    url: config.url,
    authToken: config.url.startsWith("file:") ? undefined : config.authToken,
  });

  for (const statement of SCHEMA) {
    await client.execute(statement);
  }

  // Lightweight migrations for databases created before a column existed.
  await ensureColumn(client, "users", "collect_emails", "INTEGER NOT NULL DEFAULT 0");
  await ensureColumn(client, "users", "email_headline", "TEXT NOT NULL DEFAULT ''");

  return client;
}

async function ensureColumn(client: Client, table: string, column: string, definition: string): Promise<void> {
  const info = await client.execute(`SELECT name FROM pragma_table_info('${table}')`);
  const exists = info.rows.some((row) => String(row.name) === column);
  if (!exists) {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function getDb(): Promise<Client> {
  if (!globalForDb.__linkhubDb) {
    globalForDb.__linkhubDb = initialise().catch((error) => {
      globalForDb.__linkhubDb = undefined;
      throw error;
    });
  }
  return globalForDb.__linkhubDb;
}

export async function dbAll<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const db = await getDb();
  const result = await db.execute({ sql, args });
  return result.rows as unknown as T[];
}

export async function dbOne<T>(sql: string, args: InValue[] = []): Promise<T | null> {
  const rows = await dbAll<T>(sql, args);
  return rows[0] ?? null;
}

export async function dbRun(sql: string, args: InValue[] = []) {
  const db = await getDb();
  return db.execute({ sql, args });
}
