import { chmodSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import * as seed from "@/data/seed";
import { POSTGRES_SCHEMA_VERSION, numberPlaceholders, postgresTables } from "./tables.mjs";

/**
 * One way to talk to the database, wherever the website runs:
 * - on your computer: a file, data/site.db (SQLite)
 * - on Vercel: the Neon database (Postgres), found through DATABASE_URL
 * Queries are written with ? for values and work on both.
 */
export type Value = string | number | null;
export type Db = {
  dialect: "sqlite" | "postgres";
  all<T>(sql: string, ...params: Value[]): Promise<T[]>;
  get<T>(sql: string, ...params: Value[]): Promise<T | undefined>;
  /** Returns how many rows changed. */
  run(sql: string, ...params: Value[]): Promise<number>;
  /** Runs all of them as one transaction: all succeed, or none do. */
  batch(statements: [string, Value[]][]): Promise<void>;
};

/** Private data on your computer: the database, and photos uploaded before 4 Dec 2026. */
export const dataDir =
  process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data");
export const uploadsDir = path.join(/* turbopackIgnore: true */ dataDir, "uploads");

const postgresUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";

/** True on Vercel before a database is connected. Nothing can be saved there. */
export const noDatabase = !!process.env.VERCEL && !postgresUrl;

// While Vercel builds the website a temporary file database still works, so
// the pages can be prepared; only visitors' requests need the real one.
const building = process.env.NEXT_PHASE === "phase-production-build";

// Kept on globalThis so development reloads reuse one connection.
const store = globalThis as { designBuddiesDbV2?: Promise<Db> };

export function db(): Promise<Db> {
  store.designBuddiesDbV2 ??= open().catch((error) => {
    store.designBuddiesDbV2 = undefined; // try again on the next request
    throw error;
  });
  return store.designBuddiesDbV2;
}

async function open(): Promise<Db> {
  if (noDatabase && !building) throw new Error("No database is connected to this website yet.");
  if (postgresUrl) return preparePostgres(await neonClient(postgresUrl));
  if (process.env.PGLITE_DIR) return preparePostgres(await pgliteClient(process.env.PGLITE_DIR));
  return openSqlite();
}

/* ---------- Postgres (Neon on Vercel; PGlite only for tests) ---------- */

type PgClient = {
  query(sql: string, params: Value[]): Promise<{ rows: Record<string, unknown>[]; changes: number }>;
  transaction(statements: [string, Value[]][]): Promise<void>;
};

async function neonClient(url: string): Promise<PgClient> {
  const { neon, types } = await import("@neondatabase/serverless");
  types.setTypeParser(20, Number); // whole numbers (BIGINT) as normal numbers
  const sql = neon(url, { fullResults: true });
  return {
    async query(text, params) {
      const result = await sql.query(text, params, { fullResults: true });
      return { rows: result.rows as Record<string, unknown>[], changes: result.rowCount ?? 0 };
    },
    async transaction(statements) {
      await sql.transaction(statements.map(([text, params]) => sql.query(text, params)));
    },
  };
}

async function pgliteClient(dir: string): Promise<PgClient> {
  const { PGlite } = await import(/* turbopackIgnore: true */ "@electric-sql/pglite");
  const pg = new PGlite(dir, { parsers: { 20: Number } });
  return {
    async query(text, params) {
      const result = await pg.query<Record<string, unknown>>(text, params);
      return { rows: result.rows, changes: result.affectedRows ?? 0 };
    },
    async transaction(statements) {
      await pg.transaction(async (tx) => {
        for (const [text, params] of statements) await tx.query(text, params);
      });
    },
  };
}

async function preparePostgres(client: PgClient): Promise<Db> {
  const pg: Db = {
    dialect: "postgres",
    all: async <T,>(sql: string, ...params: Value[]) =>
      (await client.query(numberPlaceholders(sql), params)).rows as T[],
    get: async <T,>(sql: string, ...params: Value[]) =>
      (await client.query(numberPlaceholders(sql), params)).rows[0] as T | undefined,
    run: async (sql: string, ...params: Value[]) =>
      (await client.query(numberPlaceholders(sql), params)).changes,
    batch: (statements) =>
      client.transaction(statements.map(([sql, params]) => [numberPlaceholders(sql), params])),
  };

  // Set up the tables the first time; afterwards this is one quick check.
  const version = await pg
    .get<{ value: string }>("SELECT value FROM meta WHERE key = 'schema'")
    .catch(() => undefined);
  if (version?.value !== POSTGRES_SCHEMA_VERSION) {
    for (const statement of postgresTables) {
      try {
        await client.query(statement, []);
      } catch (error) {
        // Another server starting at the same moment may have just made it.
        if (!/already exists|duplicate key/i.test(String(error))) throw error;
      }
    }
    await pg.run(
      "INSERT INTO meta (key, value) VALUES ('schema', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
      POSTGRES_SCHEMA_VERSION,
    );
  }
  // A brand-new database starts with the website's first content. The check
  // inside each insert means several starting servers cannot add it twice,
  // and deleted items never come back.
  const seeded = await pg.get("SELECT 1 FROM meta WHERE key = 'seeded'");
  if (!seeded) {
    const unseeded = "WHERE NOT EXISTS (SELECT 1 FROM meta WHERE key = 'seeded')";
    await pg.batch([
      ...seedRows().map(
        (row): [string, Value[]] => [
          `INSERT INTO items (collection, id, position, data) SELECT ?, ?, ?, ? ${unseeded} ON CONFLICT DO NOTHING`,
          row,
        ],
      ),
      ["INSERT INTO meta (key, value) VALUES ('seeded', '1') ON CONFLICT DO NOTHING", []],
    ]);
  }
  return pg;
}

/** The website's first content, as rows for the items table. */
function seedRows(): Value[][] {
  const rows: Value[][] = [];
  const add = (name: string, list: object[], id: (row: never, i: number) => string) =>
    list.forEach((row, i) => rows.push([name, id(row as never, i), i, JSON.stringify(row)]));
  add("designs", seed.designs, (d: { slug: string }) => d.slug);
  add("projects", seed.projects, (p: { slug: string }) => p.slug);
  add("services", seed.services, (s: { id: string }) => s.id);
  add("team", seed.team, (_m: never, i) => `member-${i + 1}`);
  add("faqs", seed.faqs, (_f: never, i) => `faq-${i + 1}`);
  add("details", [seed.details], () => "main");
  return rows;
}

/* ---------- SQLite (your computer) ---------- */

const sqliteTables = `
  CREATE TABLE IF NOT EXISTS items (
    collection TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL,
    data TEXT NOT NULL, PRIMARY KEY (collection, id));
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY, created_at TEXT NOT NULL DEFAULT (datetime('now')),
    status TEXT NOT NULL DEFAULT 'new',
    kind TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
    area TEXT NOT NULL, services TEXT NOT NULL, designs TEXT NOT NULL,
    property TEXT NOT NULL, size TEXT NOT NULL, budget TEXT NOT NULL,
    timeline TEXT NOT NULL, notes TEXT NOT NULL, contact_by TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, expires_at INTEGER NOT NULL);
`;

/** Version 2: two-step login, known devices, rate limits and the activity log. */
const sqliteSecurity = `
  ALTER TABLE admins ADD COLUMN totp TEXT NOT NULL DEFAULT '';
  ALTER TABLE admins ADD COLUMN totp_pending TEXT NOT NULL DEFAULT '';
  ALTER TABLE admins ADD COLUMN totp_step INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE sessions ADD COLUMN last_seen INTEGER NOT NULL DEFAULT 0;
  DROP TABLE IF EXISTS login_attempts;
  CREATE TABLE devices (token TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, at INTEGER NOT NULL);
  CREATE TABLE hits (kind TEXT NOT NULL, key TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE INDEX hits_by_key ON hits (kind, key, at);
  CREATE TABLE audit (
    id INTEGER PRIMARY KEY, at INTEGER NOT NULL, username TEXT NOT NULL,
    action TEXT NOT NULL, ip TEXT NOT NULL);
`;

function openSqlite(): Db {
  mkdirSync(uploadsDir, { recursive: true, mode: 0o700 });
  const file = path.join(/* turbopackIgnore: true */ dataDir, "site.db");
  const conn = new DatabaseSync(file, { timeout: 10000 });
  // Readable only by the account that runs the website (Linux servers).
  if (process.platform !== "win32") chmodSync(file, 0o600);

  // One transaction, so several build workers cannot set it up twice.
  conn.exec("BEGIN IMMEDIATE");
  try {
    const { user_version: version } = conn.prepare("PRAGMA user_version").get() as {
      user_version: number;
    };
    if (version < 1) {
      conn.exec(sqliteTables);
      const insert = conn.prepare(
        "INSERT OR IGNORE INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)",
      );
      for (const row of seedRows()) insert.run(...row);
    }
    if (version < 2) {
      conn.exec(sqliteSecurity);
      conn.exec("PRAGMA user_version = 2");
    }
    conn.exec("COMMIT");
  } catch (error) {
    conn.exec("ROLLBACK");
    conn.close();
    throw error;
  }

  // Rows come back as plain objects, like they do from Postgres.
  const plain = <T,>(row: unknown) => ({ ...(row as object) }) as T;
  return {
    dialect: "sqlite",
    all: async <T,>(sql: string, ...params: Value[]) =>
      conn.prepare(sql).all(...params).map((row) => plain<T>(row)),
    get: async <T,>(sql: string, ...params: Value[]) => {
      const row = conn.prepare(sql).get(...params);
      return row ? plain<T>(row) : undefined;
    },
    run: async (sql: string, ...params: Value[]) =>
      Number(conn.prepare(sql).run(...params).changes),
    batch: async (statements) => {
      conn.exec("BEGIN IMMEDIATE");
      try {
        for (const [sql, params] of statements) conn.prepare(sql).run(...params);
        conn.exec("COMMIT");
      } catch (error) {
        conn.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

/** Current time as stored in leads.created_at: "YYYY-MM-DD HH:MM:SS" in UTC. */
export function utcStamp(offsetSeconds = 0) {
  return new Date(Date.now() + offsetSeconds * 1000).toISOString().slice(0, 19).replace("T", " ");
}
