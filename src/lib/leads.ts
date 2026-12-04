import { db } from "./db";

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
export function saveLead(lead: Fields): boolean {
  const recent = db()
    .prepare(
      "SELECT count(*) AS n FROM leads WHERE phone = ? AND created_at > datetime('now', '-1 hour')",
    )
    .get(lead.phone) as { n: number };
  if (recent.n >= 5) return false;
  db()
    .prepare(
      `INSERT INTO leads (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
    )
    .run(...columns.map((c) => lead[c]));
  return true;
}

export function listLeads(status?: LeadStatus): Lead[] {
  const where = status ? "WHERE status = ?" : "";
  return db()
    .prepare(`SELECT * FROM leads ${where} ORDER BY id DESC LIMIT 500`)
    .all(...(status ? [status] : []))
    .map((row) => ({ ...row })) as unknown as Lead[];
}

export function countNewLeads(): number {
  return (db().prepare("SELECT count(*) AS n FROM leads WHERE status = 'new'").get() as { n: number }).n;
}

export function updateLead(id: number, status: LeadStatus) {
  db().prepare("UPDATE leads SET status = ? WHERE id = ?").run(status, id);
}

export function removeLead(id: number) {
  db().prepare("DELETE FROM leads WHERE id = ?").run(id);
}
