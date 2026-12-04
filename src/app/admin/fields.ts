import { listItems } from "@/lib/content";
import { collections, type CollectionName, type Field } from "@/lib/schema";

/** Form fields, with the current projects filled in as choices. */
export function fieldsFor(name: CollectionName): Field[] {
  return collections[name].fields.map((f) =>
    f.key === "project"
      ? {
          ...f,
          options: listItems("projects").map((p) => ({
            value: p.id,
            label: String(p.value.name),
          })),
        }
      : f,
  );
}
