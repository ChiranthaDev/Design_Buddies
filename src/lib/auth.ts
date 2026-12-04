import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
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

async function findAdmin(column: "id" | "username", value: string | number) {
  const row = await (await db()).get<AdminRow>(`SELECT * FROM admins WHERE ${column} = ?`, value);
  return row && { ...row, id: Number(row.id), totp_step: Number(row.totp_step) };
}

export type LoginResult = { error: string; needCode: boolean } | null;

/** Returns null when logged in. */
export async function logIn(
  usernameInput: string,
  password: string,
  code: string,
): Promise<LoginResult> {
  const conn = await db();
  const username = usernameInput.trim().toLowerCase().slice(0, 60);
  const admin = await findAdmin("username", username);

  // A browser that has logged in before has its own allowance, so someone
  // guessing from elsewhere cannot lock the real owner out.
  const deviceToken = (await cookies()).get(DEVICE_COOKIE)?.value;
  const device = deviceToken ? sha256(deviceToken) : "";
  const known =
    !!admin &&
    !!device &&
    !!(await conn.get("SELECT 1 FROM devices WHERE token = ? AND admin_id = ?", device, admin.id));
  const [kind, key] = known ? ["login-device", device] : ["login-user", username];
  const ok =
    (await allow("login-ip", await clientIp(), 30, QUARTER)) &&
    (await allow(kind, key, 8, QUARTER)) &&
    (known || (await allow("login-all", "", 100, QUARTER)));
  if (!ok) return { error: TOO_MANY, needCode: false };

  const correct = await checkPassword(password, admin?.password ?? DUMMY);
  if (!admin || !correct) {
    await record(username, "Failed login");
    return { error: "The username or password is not correct.", needCode: false };
  }
  if (admin.totp) {
    if (!code) return { error: "", needCode: true };
    if (!(await acceptCode(admin, admin.totp, code))) {
      await record(username, "Failed login (wrong code)");
      return { error: "That code is not correct. Try the newest one.", needCode: true };
    }
  }

  await forget(kind, key);
  await startSession(admin.id, known ? undefined : await rememberDevice(admin.id));
  await record(admin.username, "Logged in");
  return null;
}

/** Accepts each code once only. */
async function acceptCode(admin: AdminRow, secret: string, code: string) {
  const step = totpStep(secret, code, admin.totp_step);
  if (step === null) return false;
  const changed = await (await db()).run(
    "UPDATE admins SET totp_step = ? WHERE id = ? AND totp_step < ?",
    step,
    admin.id,
    step,
  );
  return changed === 1;
}

async function rememberDevice(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const conn = await db();
  await conn.run("DELETE FROM devices WHERE at < ?", now() - 52 * WEEK);
  await conn.run(
    "INSERT INTO devices (token, admin_id, at) VALUES (?, ?, ?)",
    sha256(token),
    adminId,
    now(),
  );
  return token;
}

async function startSession(adminId: number, deviceToken?: string) {
  const token = randomBytes(32).toString("base64url");
  const conn = await db();
  await conn.run("DELETE FROM sessions WHERE expires_at < ? OR last_seen < ?", now(), now() - IDLE);
  // Only a fingerprint is stored, so a copied database cannot be used to log in.
  await conn.run(
    "INSERT INTO sessions (token, admin_id, expires_at, last_seen) VALUES (?, ?, ?, ?)",
    sha256(token),
    adminId,
    now() + WEEK,
    now(),
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: WEEK });
  if (deviceToken) jar.set(DEVICE_COOKIE, deviceToken, { ...cookieOptions, maxAge: 52 * WEEK });
}

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // Login checks always happen at the moment of the visit, never in advance.
  await connection();
  const conn = await db();
  const row = await conn.get<{
    id: number;
    username: string;
    totp: string;
    token: string;
    last_seen: number;
  }>(
    `SELECT admins.id, admins.username, admins.totp, sessions.token, sessions.last_seen
     FROM sessions JOIN admins ON admins.id = sessions.admin_id
     WHERE sessions.token = ? AND sessions.expires_at > ? AND sessions.last_seen > ?`,
    sha256(token),
    now(),
    now() - IDLE,
  );
  if (!row) return null;
  if (Number(row.last_seen) < now() - 60)
    await conn.run("UPDATE sessions SET last_seen = ? WHERE token = ?", now(), row.token);
  return { id: Number(row.id), username: row.username, twoStep: !!row.totp, session: row.token };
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
  if (token) await (await db()).run("DELETE FROM sessions WHERE token = ?", sha256(token));
  jar.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

export async function otherSessions(adminId: number, session: string) {
  const row = await (await db()).get<{ n: number }>(
    `SELECT CAST(count(*) AS INTEGER) AS n FROM sessions WHERE admin_id = ? AND token != ?
     AND expires_at > ? AND last_seen > ?`,
    adminId,
    session,
    now(),
    now() - IDLE,
  );
  return Number(row?.n ?? 0);
}

export async function logOutOthers() {
  const admin = await requireAdmin();
  const conn = await db();
  await conn.run("DELETE FROM sessions WHERE admin_id = ? AND token != ?", admin.id, admin.session);
  const own = (await cookies()).get(DEVICE_COOKIE)?.value ?? "";
  await conn.run("DELETE FROM devices WHERE admin_id = ? AND token != ?", admin.id, sha256(own));
  await record(admin.username, "Logged out other devices");
}

/** Asks for the password again before a sensitive change. */
async function confirmPassword(password: string) {
  const admin = await requireAdmin();
  if (!(await allow("confirm", String(admin.id), 8, QUARTER))) return { error: TOO_MANY };
  const row = (await findAdmin("id", admin.id))!;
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
  const conn = await db();
  await conn.batch([
    ["UPDATE admins SET password = ? WHERE id = ?", [hash, row.id]],
    ["DELETE FROM sessions WHERE admin_id = ?", [row.id]],
    ["DELETE FROM devices WHERE admin_id = ?", [row.id]],
  ]);
  await forget("confirm", String(row.id));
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
  await (await db()).run("UPDATE admins SET totp_pending = ? WHERE id = ?", secret, row.id);
  return { secret, username: row.username };
}

export async function finishTwoStep(code: string): Promise<string | null> {
  const admin = await requireAdmin();
  if (!(await allow("confirm", String(admin.id), 8, QUARTER))) return TOO_MANY;
  const row = (await findAdmin("id", admin.id))!;
  if (!row.totp_pending || row.totp) return "Please start again.";
  if (!(await acceptCode(row, row.totp_pending, code)))
    return "That code is not correct. Try the newest one.";
  const conn = await db();
  await conn.batch([
    ["UPDATE admins SET totp = totp_pending, totp_pending = '' WHERE id = ?", [row.id]],
    ["DELETE FROM sessions WHERE admin_id = ? AND token != ?", [row.id, admin.session]],
  ]);
  await forget("confirm", String(row.id));
  await record(row.username, "Turned on two-step login");
  return null;
}

export async function stopTwoStep(password: string, code: string): Promise<string | null> {
  const { error, row } = await confirmPassword(password);
  if (!row) return error;
  if (!row.totp) return null;
  if (!(await acceptCode(row, row.totp, code))) return "That code is not correct. Try the newest one.";
  await (await db()).run("UPDATE admins SET totp = '', totp_pending = '' WHERE id = ?", row.id);
  await record(row.username, "Turned off two-step login");
  return null;
}
