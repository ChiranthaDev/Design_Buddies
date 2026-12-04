import { db, utcStamp } from "./db";

export const leadStatuses = ["new", "contacted", "done"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

type Fields = {
  kind: string;
  name: string;
  phone: string;
  email: string;
  area: string;
  services: string;
  designs: string;
  property: string;
  size: string;
  budget: string;
  timeline: string;
  notes: string;
  contact_by: string;
};
export type Lead = Fields & { id: number; created_at: string; status: LeadStatus };

const columns = [
  "kind", "name", "phone", "email", "area", "services", "designs",
  "property", "size", "budget", "timeline", "notes", "contact_by",
] as const;

/** Returns false when this phone number has sent too many in the last hour. */
export async function saveLead(lead: Fields): Promise<boolean> {
  const conn = await db();
  const recent = await conn.get<{ n: number }>(
    "SELECT CAST(count(*) AS INTEGER) AS n FROM leads WHERE phone = ? AND created_at > ?",
    lead.phone,
    utcStamp(-60 * 60),
  );
  if (Number(recent?.n) >= 5) return false;
  await conn.run(
    `INSERT INTO leads (created_at, ${columns.join(", ")}) VALUES (?, ${columns.map(() => "?").join(", ")})`,
    utcStamp(),
    ...columns.map((c) => lead[c]),
  );
  return true;
}

export async function listLeads(status?: LeadStatus): Promise<Lead[]> {
  const where = status ? "WHERE status = ?" : "";
  const rows = await (await db()).all<Lead>(
    `SELECT * FROM leads ${where} ORDER BY id DESC LIMIT 500`,
    ...(status ? [status] : []),
  );
  return rows.map((row) => ({ ...row, id: Number(row.id) }));
}

export async function countNewLeads(): Promise<number> {
  const row = await (await db()).get<{ n: number }>(
    "SELECT CAST(count(*) AS INTEGER) AS n FROM leads WHERE status = 'new'",
  );
  return Number(row?.n ?? 0);
}

export async function updateLead(id: number, status: LeadStatus) {
  await (await db()).run("UPDATE leads SET status = ? WHERE id = ?", status, id);
}

export async function removeLead(id: number) {
  await (await db()).run("DELETE FROM leads WHERE id = ?", id);
}
