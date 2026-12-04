import { randomBytes } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import * as seed from "@/data/seed";
import type { Content } from "@/data/types";
import { db } from "./db";

type Row = { id: string; data: string };
export type Item = { id: string; value: Record<string, unknown> };

/** Items of one collection, in display order. */
export async function listItems(collection: string): Promise<Item[]> {
  const rows = await (await db()).all<Row>(
    "SELECT id, data FROM items WHERE collection = ? ORDER BY position, id",
    collection,
  );
  return rows.map((r) => ({ id: r.id, value: JSON.parse(r.data) }));
}

export async function getItem(collection: string, id: string): Promise<Item | undefined> {
  const row = await (await db()).get<Row>(
    "SELECT id, data FROM items WHERE collection = ? AND id = ?",
    collection,
    id,
  );
  return row && { id: row.id, value: JSON.parse(row.data) };
}

export async function updateItem(collection: string, id: string, value: object) {
  await (await db()).run(
    "UPDATE items SET data = ? WHERE collection = ? AND id = ?",
    JSON.stringify(value),
    collection,
    id,
  );
}

/** Adds an item with a web address made from its name, e.g. "Oak Kitchen" to oak-kitchen. */
export async function addItem(collection: string, name: string, value: Record<string, unknown>) {
  const conn = await db();
  const base =
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || randomBytes(4).toString("hex");
  let id = base;
  for (let n = 2; id === "new" || (await getItem(collection, id)); n++) id = `${base}-${n}`;
  const { next } = (await conn.get<{ next: number }>(
    "SELECT coalesce(max(position), -1) + 1 AS next FROM items WHERE collection = ?",
    collection,
  ))!;
  const data = collection === "designs" || collection === "projects" ? { ...value, slug: id } : value;
  await conn.run(
    "INSERT INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)",
    collection,
    id,
    Number(next),
    JSON.stringify(data),
  );
  return id;
}

export async function removeItem(collection: string, id: string) {
  await (await db()).run("DELETE FROM items WHERE collection = ? AND id = ?", collection, id);
}

export async function shiftItem(collection: string, id: string, by: -1 | 1) {
  const ids = (await listItems(collection)).map((i) => i.id);
  const from = ids.indexOf(id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  await (await db()).batch(
    ids.map((itemId, i) => [
      "UPDATE items SET position = ? WHERE collection = ? AND id = ?",
      [i, collection, itemId],
    ]),
  );
}

/** Everything the public website shows. Refreshed whenever the admin saves. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  const all = async <T,>(name: string) => (await listItems(name)).map((i) => i.value as T);
  return {
    details: (await all<Content["details"]>("details"))[0] ?? seed.details,
    designs: await all("designs"),
    projects: await all("projects"),
    services: await all("services"),
    team: await all("team"),
    faqs: await all("faqs"),
  };
}
