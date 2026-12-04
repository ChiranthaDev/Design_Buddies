// One-time move of your content, login and enquiries from this computer
// (data/site.db) to the live database: npm run live:copy
// It refuses to run once the live site has a login, so it can never
// overwrite live changes by accident. Add --force only if you are sure.
import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { POSTGRES_SCHEMA_VERSION } from "../src/lib/tables.mjs";
import { openLive } from "./live-db.mjs";

const file = path.join(process.env.DATA_DIR ?? "data", "site.db");
if (!existsSync(file)) {
  console.error(`No local database at ${file}. Nothing was copied.`);
  process.exit(1);
}
const local = new DatabaseSync(file, { readOnly: true });
const items = local.prepare("SELECT collection, id, position, data FROM items").all();
const admins = local
  .prepare("SELECT id, username, password, totp, totp_pending, totp_step FROM admins")
  .all();
const leads = local.prepare("SELECT * FROM leads ORDER BY id").all();
local.close();

const live = await openLive();
const existing = await live.get("SELECT CAST(count(*) AS INTEGER) AS n FROM admins");
if (existing.n > 0 && !process.argv.includes("--force")) {
  console.error("The live database already has a login, so nothing was copied (use --force to replace).");
  process.exit(1);
}

const leadColumns = [
  "id", "created_at", "status", "kind", "name", "phone", "email", "area", "services",
  "designs", "property", "size", "budget", "timeline", "notes", "contact_by",
];
await live.batch([
  ["DELETE FROM items", []],
  ["DELETE FROM sessions", []],
  ["DELETE FROM devices", []],
  ["DELETE FROM admins", []],
  ...items.map((i) => [
    "INSERT INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)",
    [i.collection, i.id, i.position, i.data],
  ]),
  ...admins.map((a) => [
    "INSERT INTO admins (id, username, password, totp, totp_pending, totp_step) VALUES (?, ?, ?, ?, ?, ?)",
    [a.id, a.username, a.password, a.totp, a.totp_pending, a.totp_step],
  ]),
  ...leads.map((l) => [
    `INSERT INTO leads (${leadColumns.join(", ")}) VALUES (${leadColumns.map(() => "?").join(", ")}) ON CONFLICT (id) DO NOTHING`,
    leadColumns.map((c) => l[c]),
  ]),
  // New rows continue after the copied ones.
  ["SELECT setval(pg_get_serial_sequence('admins', 'id'), GREATEST((SELECT max(id) FROM admins), 1))", []],
  ["SELECT setval(pg_get_serial_sequence('leads', 'id'), GREATEST((SELECT max(id) FROM leads), 1))", []],
  ["INSERT INTO meta (key, value) VALUES ('seeded', '1') ON CONFLICT (key) DO NOTHING", []],
  ["INSERT INTO meta (key, value) VALUES ('schema', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [POSTGRES_SCHEMA_VERSION]],
]);

const count = async (table) =>
  (await live.get(`SELECT CAST(count(*) AS INTEGER) AS n FROM ${table}`)).n;
console.log(
  `Copied to the live database: ${await count("items")} content items, ` +
    `${await count("admins")} login(s), ${await count("leads")} enquiries.`,
);
await live.close();
