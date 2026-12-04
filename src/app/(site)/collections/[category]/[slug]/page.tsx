import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DesignOptions, Gallery } from "@/components/design-options";
import { ProjectCard } from "@/components/project-card";
import { TextLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getCategory } from "@/data/catalog";
import type { Design } from "@/data/types";
import { getContent } from "@/lib/content";
import { lkr, ph } from "@/lib/site";

type Props = PageProps<"/collections/[category]/[slug]">;

export async function generateStaticParams() {
  const { designs } = await getContent();
  return designs.map((d) => ({ category: d.category, slug: d.slug }));
}

async function find(params: Props["params"]): Promise<Design | undefined> {
  const { category, slug } = await params;
  const { designs } = await getContent();
  return designs.find((d) => d.slug === slug && d.category === category);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const design = await find(params);
  return { title: design?.name, description: design?.description };
}

export default async function DesignPage({ params }: Props) {
  const design = await find(params);
  if (!design) notFound();
  const { details, projects, services } = await getContent();
  const category = getCategory(design.category)!;
  const service = services.find((s) => s.key === category.service);

  // The project it was built in first, then others of the same kind.
  const home = projects.find((p) => p.slug === design.project);
  const related = [
    ...(home ? [home] : []),
    ...projects.filter((p) => p !== home && p.service === category.service),
  ].slice(0, 3);

  const warranty = ph(details.warranty, "X-year warranty");
  const promises = [
    "Free site visit & measurement",
    "3D design before production",
    `Installed by our own team${warranty ? ` · ${warranty}` : ""}`,
  ];

  return (
    <>
      <div className="container-site pt-6 pb-16">
        <Breadcrumbs
          trail={[{ label: category.label, href: `/collections/${category.slug}` }]}
          current={design.name}
        />
        <div className="mt-4 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          <Gallery images={design.images} name={design.name} />
          <div className="flex flex-col gap-5">
            <Eyebrow>
              {category.singular} · {design.style}
            </Eyebrow>
            <h1 className="heading">{design.name}</h1>
            <p className="text-muted">{design.description}</p>
            <div className="rounded-card border border-line bg-white p-6">
              <p className="text-muted">Starting from</p>
              <p className="text-[2rem] font-bold">{lkr(design.priceFrom)}</p>
              <p className="text-sm text-muted">Final price after a free site measurement.</p>
            </div>
            <DesignOptions design={design} />
            <ul className="space-y-2 border-t border-line pt-5 text-[0.9375rem] text-muted">
              {promises.map((p) => (
                <li key={p}>✓ {p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="border-y border-line bg-white">
        <div className="container-site grid gap-10 py-14 md:grid-cols-3 lg:py-18">
          <div>
            <h2 className="mb-4 text-h3">What we offer</h2>
            <ul className="list-disc space-y-3 pl-5 text-muted">
              {service?.included.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-h3">Specifications</h2>
            <dl className="grid grid-cols-[6rem_1fr] gap-y-3">
              <dt className="text-muted">Style</dt>
              <dd>{design.style}</dd>
              <dt className="text-muted">{category.slug === "kitchens" ? "Layout" : "Type"}</dt>
              <dd>{design.layout}</dd>
              <dt className="text-muted">Finish</dt>
              <dd>{design.colour}</dd>
              <dt className="text-muted">Size</dt>
              <dd>Made to measure</dd>
            </dl>
          </div>
          <div>
            <h2 className="mb-4 text-h3">How pricing works</h2>
            <ol className="list-decimal space-y-3 pl-5 text-muted">
              <li>Request a quote — online or on WhatsApp.</li>
              <li>We visit and measure, free of charge.</li>
              <li>You get a 3D design and an itemised quote.</li>
              <li>Approve, and we schedule production.</li>
            </ol>
          </div>
        </div>
      </section>

      {related.length > 0 && (
      <section className="container-site section">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[2rem] font-semibold tracking-tight">See our work in real homes</h2>
          <TextLink href="/projects">All projects</TextLink>
        </div>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>
      )}
    </>
  );
}
