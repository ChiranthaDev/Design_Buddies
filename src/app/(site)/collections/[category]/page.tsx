import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CollectionBrowser, SavedBar } from "@/components/collection-browser";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { categories, getCategory } from "@/data/catalog";
import { getContent } from "@/lib/content";
import { whatsapp } from "@/lib/site";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[category]">): Promise<Metadata> {
  const category = getCategory((await params).category);
  return { title: category?.title };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[category]">) {
  const category = getCategory((await params).category);
  if (!category) notFound();
  const { details } = await getContent();

  return (
    <>
      <div className="container-site flex flex-col gap-8 pt-8 pb-16">
        <div className="flex max-w-3xl flex-col gap-3">
          <Breadcrumbs
            trail={[{ label: "Collections", href: "/collections/kitchens" }]}
            current={category.label}
          />
          <h1 className="title">{category.title}</h1>
          <p className="text-lg text-muted">
            Made-to-measure designs to start from. Save the ones you like and we&apos;ll quote them
            together after a free site measurement.
          </p>
        </div>
        <nav aria-label="Collections" className="overflow-x-auto border-b border-line">
          <ul className="flex">
            {categories.map((c) => {
              const active = c.slug === category.slug;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/collections/${c.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center border-b-3 px-5 font-semibold ${active ? "border-green" : "border-transparent text-muted hover:text-ink"}`}
                  >
                    {c.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <CollectionBrowser key={category.slug} category={category.slug} />
        <section className="mt-8 grid overflow-hidden rounded-card bg-forest text-white lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col items-start justify-center gap-4 p-7 lg:p-12">
            <h2 className="text-[2rem] leading-tight font-semibold tracking-tight">
              Don&apos;t see your {category.singular} here?
            </h2>
            <p className="text-white/80">
              Our work is made to measure. Share a photo of your space or a design you like and
              we&apos;ll take it from there.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/contact?service=${category.service}`} variant="dark-primary">
                Start a custom design
              </ButtonLink>
              <ButtonLink
                href={whatsapp(details, "Hi Design Buddies, here is a photo of my space:")}
                target="_blank"
                rel="noopener noreferrer"
                variant="dark-secondary"
              >
                Send photos on WhatsApp
              </ButtonLink>
            </div>
          </div>
          <Photo
            src={category.image}
            alt=""
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="aspect-[2/1] rounded-none"
            badge={category.image.includes("concept") ? "Design concept" : undefined}
          />
        </section>
      </div>
      <SavedBar />
    </>
  );
}
