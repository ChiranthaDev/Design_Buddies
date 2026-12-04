import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/photo";
import { categories } from "@/data/catalog";
import { ButtonLink } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { listItems } from "@/lib/content";
import { collections, type CollectionName } from "@/lib/schema";
import { lkr } from "@/lib/site";
import { moveItem } from "../../actions";

const arrow =
  "flex size-11 items-center justify-center rounded-full border border-line hover:border-green disabled:opacity-30";

export default async function ListPage({ params }: PageProps<"/admin/[collection]">) {
  await requireAdmin();
  const { collection } = await params;
  if (!Object.hasOwn(collections, collection)) notFound();
  const config = collections[collection as CollectionName];
  const items = await listItems(collection);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="heading">{config.title}</h1>
        {!config.fixed && (
          <ButtonLink href={`/admin/${collection}/new`}>Add {config.singular}</ButtonLink>
        )}
      </div>
      <p className="mb-4 text-sm text-muted">
        The website uses this order. Use the arrows to change it.
      </p>
      <ul className="divide-y divide-line rounded-card border border-line bg-white">
        {items.map(({ id, value }, i) => {
          const images = value.images as string[] | undefined;
          const photo = images?.[0] ?? (value.photo as string) ?? (value.image as string);
          const category = categories.find((c) => c.slug === value.category)?.label;
          const note = [category, value.group, value.name !== value[config.nameKey] && value.name]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={id} className="flex items-center gap-4 p-4">
              {photo && <Photo src={photo} alt="" sizes="80px" className="h-12 w-14 shrink-0 sm:h-14 sm:w-18" />}
              <Link href={`/admin/${collection}/${id}`} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center wrap-anywhere hover:underline">
                <strong className="block">{String(value[config.nameKey])}</strong>
                <span className="text-sm text-muted">
                  {note}
                  {typeof value.priceFrom === "number" && ` ${note && "·"} ${lkr(value.priceFrom)}`}
                  {collection === "faqs" && !value.a && "No answer yet, hidden on the website"}
                  {collection === "team" && !value.name && "No name yet, hidden on the website"}
                </span>
              </Link>
              <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <form action={moveItem.bind(null, collection, id, -1)}>
                <button type="submit" disabled={i === 0} aria-label="Move up" className={arrow}>
                  ↑
                </button>
              </form>
              <form action={moveItem.bind(null, collection, id, 1)}>
                <button
                  type="submit"
                  disabled={i === items.length - 1}
                  aria-label="Move down"
                  className={arrow}
                >
                  ↓
                </button>
              </form>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
