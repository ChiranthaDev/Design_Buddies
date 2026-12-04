// Creates an admin login, or resets its password.
//   npm run admin        — on this computer
//   npm run admin:live   — on the live website (needs .env.live)
import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { Writable } from "node:stream";

let hide = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hide) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();

async function ask(question, secret = false) {
  process.stdout.write(question);
  hide = secret;
  const { value = "" } = await lines.next();
  hide = false;
  if (secret) process.stdout.write("\n");
  return value;
}

const username = (await ask("Username: ")).trim().toLowerCase();
if (!/^[a-z0-9._-]{3,60}$/.test(username)) {
  console.log("Use 3 to 60 letters, numbers, dots, dashes or underscores.");
  process.exit(1);
}
const password = await ask("Password (hidden, at least 10 characters): ", true);
if (password.length < 10 || password.length > 200) {
  console.log("The password must be 10 to 200 characters. Nothing was changed.");
  process.exit(1);
}
if ((await ask("Type the password again: ", true)) !== password) {
  console.log("The passwords do not match. Nothing was changed.");
  process.exit(1);
}
rl.close();

// Keep in step with src/lib/auth.ts.
const salt = randomBytes(16);
const key = scryptSync(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 128 * 1024 * 1024 });

const hash = `${salt.toString("hex")}:${key.toString("hex")}`;
const live = process.argv.includes("--live");

if (live) {
  // npm run admin:live — the login for the live website (Neon database).
  const { openLive } = await import("./live-db.mjs");
  const db = await openLive();
  await db.run(
    "INSERT INTO admins (username, password) VALUES (?, ?) ON CONFLICT (username) DO UPDATE SET password = excluded.password",
    username,
    hash,
  );
  const id = (await db.get("SELECT id FROM admins WHERE username = ?", username)).id;
  await db.batch([
    ["DELETE FROM sessions WHERE admin_id = ?", [id]],
    ["DELETE FROM devices WHERE admin_id = ?", [id]],
    ["DELETE FROM hits WHERE kind = 'login-user' AND key = ?", [username]],
  ]);
  const reset = await db.run(
    "UPDATE admins SET totp = '', totp_pending = '' WHERE id = ? AND totp != ''",
    id,
  );
  if (reset) console.log("Two-step login was turned off. Turn it on again in Account.");
  await db.run(
    "INSERT INTO audit (at, username, action, ip) VALUES (?, ?, ?, ?)",
    Math.floor(Date.now() / 1000),
    username,
    "Login created or reset from a computer",
    "script",
  );
  await db.close();
  console.log(`Done. Log in at /admin on the live website with the username "${username}".`);
  process.exit(0);
}

const dir = process.env.DATA_DIR ?? "data";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "site.db"), { timeout: 10000 });
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, expires_at INTEGER NOT NULL);
`);
db.prepare(
  "INSERT INTO admins (username, password) VALUES (?, ?) ON CONFLICT (username) DO UPDATE SET password = excluded.password",
).run(username, hash);
db.prepare(
  "DELETE FROM sessions WHERE admin_id = (SELECT id FROM admins WHERE username = ?)",
).run(username);
// Older databases get these tables when the website next starts.
if (db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'audit'").get()) {
  db.prepare("DELETE FROM hits WHERE kind = 'login-user' AND key = ?").run(username);
  db.prepare("DELETE FROM devices WHERE admin_id = (SELECT id FROM admins WHERE username = ?)").run(username);
  const reset = db
    .prepare("UPDATE admins SET totp = '', totp_pending = '' WHERE username = ? AND totp != ''")
    .run(username);
  if (reset.changes) console.log("Two-step login was turned off. Turn it on again in Account.");
  db.prepare("INSERT INTO audit (at, username, action, ip) VALUES (unixepoch(), ?, ?, ?)").run(
    username, "Login created or reset on the server", "server",
  );
}
console.log(`Done. Log in at /admin with the username "${username}".`);
process.exit(0);
