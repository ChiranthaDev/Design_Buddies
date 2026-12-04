import { listItems } from "@/lib/content";
import { collections, type CollectionName, type Field } from "@/lib/schema";

/** Form fields, with the current projects filled in as choices. */
export async function fieldsFor(name: CollectionName): Promise<Field[]> {
  const projects = await listItems("projects");
  return collections[name].fields.map((f) =>
    f.key === "project"
      ? {
          ...f,
          options: projects.map((p) => ({
            value: p.id,
            label: String(p.value.name),
          })),
        }
      : f,
  );
}
