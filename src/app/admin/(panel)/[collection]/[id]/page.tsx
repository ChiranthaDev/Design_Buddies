import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Editor } from "@/components/admin/editor";
import { designHref } from "@/data/catalog";
import { requireAdmin } from "@/lib/auth";
import { getItem } from "@/lib/content";
import { collections, type CollectionName } from "@/lib/schema";
import { deleteItem } from "../../../actions";
import { fieldsFor } from "../../../fields";

export default async function EditPage({ params }: PageProps<"/admin/[collection]/[id]">) {
  await requireAdmin();
  const { collection, id } = await params;
  if (!Object.hasOwn(collections, collection)) notFound();
  const name = collection as CollectionName;
  const config = collections[name];
  const isNew = id === "new";
  const item = isNew ? undefined : await getItem(name, id);
  if (isNew ? config.fixed : !item) notFound();

  const title = item ? String(item.value[config.nameKey]) : `Add ${config.singular}`;
  const href =
    item && name === "designs"
      ? designHref({ slug: id, category: String(item.value.category) })
      : item && name === "projects"
        ? `/projects/${id}`
        : "";

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${name}`} className="inline-flex min-h-11 items-center text-green hover:underline">
        ← {config.title}
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="heading">{title}</h1>
        {href && (
          <a href={href} target="_blank" className="inline-flex min-h-11 items-center font-semibold text-green hover:underline">
            View on website
          </a>
        )}
      </div>
      <Editor
        key={id}
        collection={name}
        id={item ? id : null}
        fields={await fieldsFor(name)}
        initial={item?.value ?? {}}
      />
      {item && !config.fixed && (
        <form action={deleteItem.bind(null, name, id)} className="mt-6">
          <ConfirmButton message={`Delete "${title}" from the website? This cannot be undone.`}>
            Delete this {config.singular}
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
