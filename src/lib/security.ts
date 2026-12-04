import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

export const now = () => Math.floor(Date.now() / 1000);
export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/**
 * The visitor's address. Only the last entry is used: it is the one added by
 * our own web server, while earlier ones can be made up by the visitor.
 */
export async function clientIp() {
  const list = (await headers()).get("x-forwarded-for") ?? "";
  return list.split(",").pop()!.trim().slice(0, 64) || "unknown";
}

/** Counts one attempt. Returns false once there have been too many. */
export async function allow(kind: string, key: string, max: number, seconds: number) {
  const conn = await db();
  await conn.run("DELETE FROM hits WHERE at < ?", now() - 24 * 60 * 60);
  const row = await conn.get<{ n: number }>(
    "SELECT CAST(count(*) AS INTEGER) AS n FROM hits WHERE kind = ? AND key = ? AND at > ?",
    kind,
    key,
    now() - seconds,
  );
  if (Number(row?.n) >= max) return false;
  await conn.run("INSERT INTO hits (kind, key, at) VALUES (?, ?, ?)", kind, key, now());
  return true;
}

export async function forget(kind: string, key: string) {
  await (await db()).run("DELETE FROM hits WHERE kind = ? AND key = ?", kind, key);
}

/** Records who did what, for the Account page. */
export async function record(username: string, action: string) {
  const conn = await db();
  await conn.run(
    "INSERT INTO audit (at, username, action, ip) VALUES (?, ?, ?, ?)",
    now(),
    username.slice(0, 60),
    action.slice(0, 200),
    await clientIp(),
  );
  await conn.run("DELETE FROM audit WHERE id <= (SELECT max(id) FROM audit) - 2000");
}

export type AuditRow = { id: number; at: number; username: string; action: string; ip: string };

export async function recentActivity(limit = 40): Promise<AuditRow[]> {
  const rows = await (await db()).all<AuditRow>(
    "SELECT * FROM audit ORDER BY id DESC LIMIT ?",
    limit,
  );
  return rows.map((row) => ({ ...row, id: Number(row.id), at: Number(row.at) }));
}

/* Two-step login codes (TOTP, RFC 6238), as used by authenticator apps. */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newTotpSecret() {
  // 32 letters from 160 random bits: each letter is 5 bits.
  let bits = "";
  for (const byte of randomBytes(20)) bits += byte.toString(2).padStart(8, "0");
  return bits.match(/.{5}/g)!.map((five) => ALPHABET[parseInt(five, 2)]).join("");
}

export function totpCode(secret: string, step: number) {
  let bits = "";
  for (const letter of secret) bits += ALPHABET.indexOf(letter).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = createHmac("sha1", key).update(counter).digest();
  const offset = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** The time step a code belongs to, or null. Codes from before lastStep cannot be reused. */
export function totpStep(secret: string, input: string, lastStep: number): number | null {
  const code = input.replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return null;
  const current = Math.floor(now() / 30);
  for (const step of [current - 1, current, current + 1]) {
    if (step > lastStep && timingSafeEqual(Buffer.from(totpCode(secret, step)), Buffer.from(code)))
      return step;
  }
  return null;
}
