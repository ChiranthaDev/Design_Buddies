// Connects the scripts to the live (Neon) database. Its address is read from
// the private file .env.live in the project folder (never put on GitHub):
//   DATABASE_URL=postgresql://...
import { existsSync, readFileSync } from "node:fs";
import { numberPlaceholders, postgresTables } from "../src/lib/tables.mjs";

function liveUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync(".env.live")) {
    console.error("No .env.live file found. Paste the Neon DATABASE_URL into it first.");
    process.exit(1);
  }
  for (const line of readFileSync(".env.live", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(?:DATABASE_URL|POSTGRES_URL)\s*=\s*["']?([^"'\s]+)["']?\s*$/);
    if (match) return match[1];
  }
  console.error("The .env.live file has no DATABASE_URL line.");
  process.exit(1);
}

/** run(sql, ...values) / all(...) / batch([[sql, values], ...]), with ? placeholders. */
export async function openLive() {
  let query, transaction, close = async () => {};
  if (process.env.PGLITE_DIR) {
    // Only for testing these scripts without the real database.
    const { PGlite } = await import("@electric-sql/pglite");
    const pg = new PGlite(process.env.PGLITE_DIR, { parsers: { 20: Number } });
    query = async (text, params) => {
      const r = await pg.query(text, params);
      return { rows: r.rows, changes: r.affectedRows ?? 0 };
    };
    transaction = (list) =>
      pg.transaction(async (tx) => {
        for (const [text, params] of list) await tx.query(text, params);
      });
    close = () => pg.close();
  } else {
    const { neon, types } = await import("@neondatabase/serverless");
    types.setTypeParser(20, Number);
    const sql = neon(liveUrl(), { fullResults: true });
    query = async (text, params) => {
      const r = await sql.query(text, params, { fullResults: true });
      return { rows: r.rows, changes: r.rowCount ?? 0 };
    };
    transaction = (list) => sql.transaction(list.map(([text, params]) => sql.query(text, params)));
  }
  for (const statement of postgresTables) await query(statement, []);
  return {
    all: async (sql, ...params) => (await query(numberPlaceholders(sql), params)).rows,
    get: async (sql, ...params) => (await query(numberPlaceholders(sql), params)).rows[0],
    run: async (sql, ...params) => (await query(numberPlaceholders(sql), params)).changes,
    batch: (list) => transaction(list.map(([sql, params]) => [numberPlaceholders(sql), params])),
    close,
  };
}
