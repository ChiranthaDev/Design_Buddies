import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { DEVICE_COOKIE, SESSION_COOKIE } from "./cookie-names";
import { db } from "./db";
import { allow, clientIp, forget, newTotpSecret, now, record, sha256, totpStep } from "./security";

const WEEK = 7 * 24 * 60 * 60;
/** Logged out after this long without using the admin. */
const IDLE = 12 * 60 * 60;
const QUARTER = 15 * 60;
const TOO_MANY = "Too many attempts. Please wait 15 minutes and try again.";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

// Keep in step with scripts/create-admin.mjs.
const cost = { N: 32768, r: 8, p: 3, maxmem: 128 * 1024 * 1024 };

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, cost, (error, key) => (error ? reject(error) : resolve(key))),
  );
}

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  const key = await derive(password.slice(0, 200), salt);
  return key.length === hash.length && timingSafeEqual(key, hash);
}

// Compared against when the username does not exist, so both cases take as long.
const DUMMY = `${"00".repeat(16)}:${"00".repeat(64)}`;

type AdminRow = {
  id: number;
  username: string;
  password: string;
  totp: string;
  totp_pending: string;
  totp_step: number;
};

const adminById = (id: number) =>
  db().prepare("SELECT * FROM admins WHERE id = ?").get(id) as AdminRow;

export type LoginResult = { error: string; needCode: boolean } | null;

/** Returns null when logged in. */
export async function logIn(
  usernameInput: string,
  password: string,
  code: string,
): Promise<LoginResult> {
  const username = usernameInput.trim().toLowerCase().slice(0, 60);
  const admin = db().prepare("SELECT * FROM admins WHERE username = ?").get(username) as
    | AdminRow
    | undefined;

  // A browser that has logged in before has its own allowance, so someone
  // guessing from elsewhere cannot lock the real owner out.
  const deviceToken = (await cookies()).get(DEVICE_COOKIE)?.value;
  const device = deviceToken ? sha256(deviceToken) : "";
  const known =
    !!admin &&
    !!device &&
    !!db().prepare("SELECT 1 FROM devices WHERE token = ? AND admin_id = ?").get(device, admin.id);
  const [kind, key] = known ? ["login-device", device] : ["login-user", username];
  const ok =
    allow("login-ip", await clientIp(), 30, QUARTER) &&
    allow(kind, key, 8, QUARTER) &&
    (known || allow("login-all", "", 100, QUARTER));
  if (!ok) return { error: TOO_MANY, needCode: false };

  const correct = await checkPassword(password, admin?.password ?? DUMMY);
  if (!admin || !correct) {
    await record(username, "Failed login");
    return { error: "The username or password is not correct.", needCode: false };
  }
  if (admin.totp) {
    if (!code) return { error: "", needCode: true };
    if (!acceptCode(admin, admin.totp, code)) {
      await record(username, "Failed login (wrong code)");
      return { error: "That code is not correct. Try the newest one.", needCode: true };
    }
  }

  forget(kind, key);
  await startSession(admin.id, known ? undefined : await rememberDevice(admin.id));
  await record(admin.username, "Logged in");
  return null;
}

/** Accepts each code once only. */
function acceptCode(admin: AdminRow, secret: string, code: string) {
  const step = totpStep(secret, code, admin.totp_step);
  if (step === null) return false;
  return (
    db()
      .prepare("UPDATE admins SET totp_step = ? WHERE id = ? AND totp_step < ?")
      .run(step, admin.id, step).changes === 1
  );
}

async function rememberDevice(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const conn = db();
  conn.prepare("DELETE FROM devices WHERE at < ?").run(now() - 52 * WEEK);
  conn
    .prepare("INSERT INTO devices (token, admin_id, at) VALUES (?, ?, ?)")
    .run(sha256(token), adminId, now());
  return token;
}

async function startSession(adminId: number, deviceToken?: string) {
  const token = randomBytes(32).toString("base64url");
  const conn = db();
  conn.prepare("DELETE FROM sessions WHERE expires_at < ? OR last_seen < ?").run(now(), now() - IDLE);
  // Only a fingerprint is stored, so a copied database cannot be used to log in.
  conn
    .prepare("INSERT INTO sessions (token, admin_id, expires_at, last_seen) VALUES (?, ?, ?, ?)")
    .run(sha256(token), adminId, now() + WEEK, now());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: WEEK });
  if (deviceToken) jar.set(DEVICE_COOKIE, deviceToken, { ...cookieOptions, maxAge: 52 * WEEK });
}

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT admins.id, admins.username, admins.totp != '' AS two_step,
              sessions.token, sessions.last_seen < unixepoch() - 60 AS stale
       FROM sessions JOIN admins ON admins.id = sessions.admin_id
       WHERE sessions.token = ? AND sessions.expires_at > unixepoch()
         AND sessions.last_seen > unixepoch() - ?`,
    )
    .get(sha256(token), IDLE) as
    | { id: number; username: string; two_step: number; token: string; stale: number }
    | undefined;
  if (!row) return null;
  if (row.stale)
    db().prepare("UPDATE sessions SET last_seen = unixepoch() WHERE token = ?").run(row.token);
  return { id: row.id, username: row.username, twoStep: !!row.two_step, session: row.token };
});

/** Every admin page and action calls this first. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token = ?").run(sha256(token));
  jar.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

export function otherSessions(adminId: number, session: string) {
  return (
    db()
      .prepare(
        `SELECT count(*) AS n FROM sessions WHERE admin_id = ? AND token != ?
         AND expires_at > unixepoch() AND last_seen > unixepoch() - ?`,
      )
      .get(adminId, session, IDLE) as { n: number }
  ).n;
}

export async function logOutOthers() {
  const admin = await requireAdmin();
  db().prepare("DELETE FROM sessions WHERE admin_id = ? AND token != ?").run(admin.id, admin.session);
  const own = (await cookies()).get(DEVICE_COOKIE)?.value ?? "";
  db().prepare("DELETE FROM devices WHERE admin_id = ? AND token != ?").run(admin.id, sha256(own));
  await record(admin.username, "Logged out other devices");
}

/** Asks for the password again before a sensitive change. */
async function confirmPassword(password: string) {
  const admin = await requireAdmin();
  if (!allow("confirm", String(admin.id), 8, QUARTER)) return { error: TOO_MANY };
  const row = adminById(admin.id);
  if (!(await checkPassword(password, row.password))) {
    await record(admin.username, "Wrong password on the account page");
    return { error: "Your current password is not correct." };
  }
  return { row };
}

/** Changes the password and logs out every other device. */
export async function changePassword(current: string, next: string): Promise<string | null> {
  const admin = await requireAdmin();
  if (next.length < 10 || next.length > 200) return "Use between 10 and 200 characters.";
  if (next.toLowerCase().includes(admin.username)) return "Do not use your username in the password.";
  const { error, row } = await confirmPassword(current);
  if (!row) return error;
  const hash = await hashPassword(next);
  db().prepare("UPDATE admins SET password = ? WHERE id = ?").run(hash, row.id);
  db().prepare("DELETE FROM sessions WHERE admin_id = ?").run(row.id);
  db().prepare("DELETE FROM devices WHERE admin_id = ?").run(row.id);
  forget("confirm", String(row.id));
  await startSession(row.id, await rememberDevice(row.id));
  await record(row.username, "Changed password");
  return null;
}

/** Step one of turning on two-step login: a secret for the authenticator app. */
export async function beginTwoStep(password: string) {
  const { error, row } = await confirmPassword(password);
  if (!row) return { error };
  if (row.totp) return { error: "Two-step login is already on." };
  const secret = newTotpSecret();
  db().prepare("UPDATE admins SET totp_pending = ? WHERE id = ?").run(secret, row.id);
  return { secret, username: row.username };
}

export async function finishTwoStep(code: string): Promise<string | null> {
  const admin = await requireAdmin();
  if (!allow("confirm", String(admin.id), 8, QUARTER)) return TOO_MANY;
  const row = adminById(admin.id);
  if (!row.totp_pending || row.totp) return "Please start again.";
  if (!acceptCode(row, row.totp_pending, code)) return "That code is not correct. Try the newest one.";
  db()
    .prepare("UPDATE admins SET totp = totp_pending, totp_pending = '' WHERE id = ?")
    .run(row.id);
  db().prepare("DELETE FROM sessions WHERE admin_id = ? AND token != ?").run(row.id, admin.session);
  forget("confirm", String(row.id));
  await record(row.username, "Turned on two-step login");
  return null;
}

export async function stopTwoStep(password: string, code: string): Promise<string | null> {
  const { error, row } = await confirmPassword(password);
  if (!row) return error;
  if (!row.totp) return null;
  if (!acceptCode(row, row.totp, code)) return "That code is not correct. Try the newest one.";
  db().prepare("UPDATE admins SET totp = '', totp_pending = '' WHERE id = ?").run(row.id);
  await record(row.username, "Turned off two-step login");
  return null;
}
