import { chmodSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import * as seed from "@/data/seed";

/** Private data: the database, and photos uploaded before 4 Dec 2026. Back this folder up. */
export const dataDir =
  process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data");
export const uploadsDir = path.join(/* turbopackIgnore: true */ dataDir, "uploads");

// Kept on globalThis so development reloads reuse one connection.
const store = globalThis as { designBuddiesDb?: DatabaseSync };

const tables = `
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
const security = `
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

function fill(conn: DatabaseSync) {
  const insert = conn.prepare(
    "INSERT OR IGNORE INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)",
  );
  const add = (name: string, rows: object[], id: (row: never, i: number) => string) =>
    rows.forEach((row, i) => insert.run(name, id(row as never, i), i, JSON.stringify(row)));
  add("designs", seed.designs, (d: { slug: string }) => d.slug);
  add("projects", seed.projects, (p: { slug: string }) => p.slug);
  add("services", seed.services, (s: { id: string }) => s.id);
  add("team", seed.team, (_m: never, i) => `member-${i + 1}`);
  add("faqs", seed.faqs, (_f: never, i) => `faq-${i + 1}`);
  add("details", [seed.details], () => "main");
}

export function db() {
  if (store.designBuddiesDb) return store.designBuddiesDb;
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
      conn.exec(tables);
      fill(conn);
    }
    if (version < 2) {
      conn.exec(security);
      conn.exec("PRAGMA user_version = 2");
    }
    conn.exec("COMMIT");
  } catch (error) {
    conn.exec("ROLLBACK");
    conn.close();
    throw error;
  }
  return (store.designBuddiesDb = conn);
}
