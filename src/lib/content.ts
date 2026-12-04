import { randomBytes } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import type { Content } from "@/data/types";
import { db } from "./db";

type Row = { id: string; data: string };
export type Item = { id: string; value: Record<string, unknown> };

/** Items of one collection, in display order. */
export function listItems(collection: string): Item[] {
  const rows = db()
    .prepare("SELECT id, data FROM items WHERE collection = ? ORDER BY position, id")
    .all(collection) as Row[];
  return rows.map((r) => ({ id: r.id, value: JSON.parse(r.data) }));
}

export function getItem(collection: string, id: string): Item | undefined {
  const row = db()
    .prepare("SELECT id, data FROM items WHERE collection = ? AND id = ?")
    .get(collection, id) as Row | undefined;
  return row && { id: row.id, value: JSON.parse(row.data) };
}

export function updateItem(collection: string, id: string, value: object) {
  db()
    .prepare("UPDATE items SET data = ? WHERE collection = ? AND id = ?")
    .run(JSON.stringify(value), collection, id);
}

/** Adds an item with a web address made from its name, e.g. "Oak Kitchen" to oak-kitchen. */
export function addItem(collection: string, name: string, value: Record<string, unknown>) {
  const base =
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || randomBytes(4).toString("hex");
  let id = base;
  for (let n = 2; id === "new" || getItem(collection, id); n++) id = `${base}-${n}`;
  const { next } = db()
    .prepare("SELECT coalesce(max(position), -1) + 1 AS next FROM items WHERE collection = ?")
    .get(collection) as { next: number };
  const data = collection === "designs" || collection === "projects" ? { ...value, slug: id } : value;
  db()
    .prepare("INSERT INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)")
    .run(collection, id, next, JSON.stringify(data));
  return id;
}

export function removeItem(collection: string, id: string) {
  db().prepare("DELETE FROM items WHERE collection = ? AND id = ?").run(collection, id);
}

export function shiftItem(collection: string, id: string, by: -1 | 1) {
  const ids = listItems(collection).map((i) => i.id);
  const from = ids.indexOf(id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  const conn = db();
  const update = conn.prepare("UPDATE items SET position = ? WHERE collection = ? AND id = ?");
  conn.exec("BEGIN IMMEDIATE");
  try {
    ids.forEach((itemId, i) => update.run(i, collection, itemId));
    conn.exec("COMMIT");
  } catch (error) {
    conn.exec("ROLLBACK");
    throw error;
  }
}

/** Everything the public website shows. Refreshed whenever the admin saves. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  const all = <T>(name: string) => listItems(name).map((i) => i.value as T);
  return {
    details: all<Content["details"]>("details")[0],
    designs: all("designs"),
    projects: all("projects"),
    services: all("services"),
    team: all("team"),
    faqs: all("faqs"),
  };
}
