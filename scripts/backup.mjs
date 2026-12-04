// Safe copy of the database and photos, even while the site runs.
//   npm run backup       — this computer (data/site.db and old uploads)
//   npm run backup:live  — the live website (needs .env.live)
// Keeps the 14 newest copies. They hold customer details, so keep them private.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const data = process.env.DATA_DIR ?? "data";
const root = process.env.BACKUP_DIR ?? "backups";
const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-");

if (process.argv.includes("--live")) {
  // npm run backup:live — copy of the live database (content, logins,
  // enquiries, activity) into one file. Photos are already in GitHub.
  const { openLive } = await import("./live-db.mjs");
  const live = await openLive();
  const tables = {};
  for (const table of ["items", "admins", "leads", "audit", "meta"])
    tables[table] = await live.all(`SELECT * FROM ${table}`);
  await live.close();
  const target = path.join(root, `${stamp}-live`);
  mkdirSync(target, { recursive: true, mode: 0o700 });
  writeFileSync(path.join(target, "live.json"), JSON.stringify(tables, null, 1), { mode: 0o600 });
  const old = readdirSync(root).filter((n) => /^\d{4}(-\d\d){5}-live$/.test(n)).sort().slice(0, -14);
  for (const folder of old) rmSync(path.join(root, folder), { recursive: true });
  console.log(
    `Backed up the live website to ${target} (${tables.items.length} content items, ` +
      `${tables.leads.length} enquiries).`,
  );
  process.exit(0);
}

const source = path.join(data, "site.db");
if (!existsSync(source)) {
  console.error("No database found. Nothing was backed up.");
  process.exit(1);
}
const name = stamp;
const target = path.join(root, name);
mkdirSync(target, { recursive: true, mode: 0o700 });

const db = new DatabaseSync(source, { timeout: 10000 });
db.prepare("VACUUM INTO ?").run(path.join(target, "site.db"));
db.close();
const copy = new DatabaseSync(path.join(target, "site.db"), { readOnly: true });
const { integrity_check: check } = copy.prepare("PRAGMA integrity_check").get();
copy.close();
if (check !== "ok") {
  console.error("The copy is damaged:", check);
  process.exit(1);
}
const uploads = path.join(data, "uploads");
if (existsSync(uploads)) cpSync(uploads, path.join(target, "uploads"), { recursive: true });

// Only folders made by this script are ever removed.
const old = readdirSync(root).filter((n) => /^\d{4}(-\d\d){5}$/.test(n)).sort().slice(0, -14);
for (const folder of old) rmSync(path.join(root, folder), { recursive: true });
console.log(`Backed up to ${target}`);
