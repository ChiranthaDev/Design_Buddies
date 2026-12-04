import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { designHref } from "@/data/catalog";
import { getContent } from "@/lib/content";
import { lkr, ph, showPlaceholders } from "@/lib/site";

type Props = PageProps<"/projects/[slug]">;

export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  return { title: project?.name, description: project?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { designs, projects } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const [cover, ...gallery] = project.images;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const used = designs.filter((d) => d.project === project.slug);
  const quote = ph(project.quote, "The client's own words about the project, used with their permission.");
  const facts = [
    { label: "Location", value: ph(project.area, "Area") },
    { label: "Scope", value: project.scope },
    { label: "Duration", value: ph(project.duration, "X weeks") },
    { label: "Completed", value: ph(project.year, "Year") },
  ].filter((f) => f.value);
  const story = [
    { label: "The brief", text: ph(project.brief, "What the client wanted") },
    { label: "Our approach", text: ph(project.approach, "How you solved it") },
    { label: "The result", text: ph(project.result, "The outcome") },
  ].filter((s) => s.text);

  return (
    <>
      <div className="container-site flex flex-col gap-8 pt-8 pb-16">
        <div className="flex max-w-4xl flex-col gap-3">
          <Breadcrumbs trail={[{ label: "Projects", href: "/projects" }]} current={project.name} />
          <Eyebrow>Project · {project.group}</Eyebrow>
          <h1 className="title">{project.name}</h1>
          <p className="text-lg text-muted">{project.summary}</p>
        </div>
        <Photo
          src={cover}
          alt={project.name}
          sizes="(min-width: 1320px) 1280px, 100vw"
          className={
            project.images.length === 1 ? "aspect-[4/5] max-w-2xl" : "aspect-[4/3] lg:aspect-[2/1]"
          }
          eager
        />
        <dl className="grid grid-cols-2 gap-6 border-b border-line pb-8 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-muted">{f.label}</dt>
              <dd className="text-lg font-bold">{f.value}</dd>
            </div>
          ))}
        </dl>
        {story.length > 0 && (
          <div className="grid gap-8 py-4 md:grid-cols-3">
            {story.map((s) => (
              <div key={s.label}>
                <h2 className="mb-2 text-eyebrow text-bronze uppercase">{s.label}</h2>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        )}
        {gallery.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {gallery.map((src, i) => (
              <Photo
                key={src}
                src={src}
                alt={`${project.name}, photo ${i + 2}`}
                sizes="(min-width: 640px) 50vw, 100vw"
                className={`aspect-[4/3] ${gallery.length % 2 && i === gallery.length - 1 ? "sm:col-span-2 sm:aspect-[2/1]" : ""}`}
              />
            ))}
          </div>
        )}
      </div>

      {(project.beforeImage || showPlaceholders) && (
        <section className="border-y border-line bg-white">
          <div className="container-site section">
            <h2 className="mb-6 text-[2rem] font-semibold tracking-tight">Before & after</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <figure>
                {project.beforeImage ? (
                  <Photo src={project.beforeImage} alt="Before" sizes="50vw" className="aspect-[7/4]" />
                ) : (
                  <div className="flex aspect-[7/4] items-center justify-center rounded-card border border-dashed border-gold bg-linen text-sm text-muted">
                    [Before photo from site visit]
                  </div>
                )}
                <figcaption className="mt-2 text-sm font-bold">Before</figcaption>
              </figure>
              <figure>
                <Photo src={cover} alt="After" sizes="50vw" className="aspect-[7/4]" />
                <figcaption className="mt-2 text-sm font-bold">After</figcaption>
              </figure>
            </div>
          </div>
        </section>
      )}

      <section className={`container-site grid gap-10 pt-6 pb-14 ${quote ? "lg:grid-cols-[1.4fr_1fr]" : ""}`}>
        {quote && (
            <figure>
              <blockquote className="text-[1.75rem] leading-snug">“{quote}”</blockquote>
              <figcaption className="mt-4 font-bold">{ph(project.client, "Client name")}</figcaption>
            </figure>
        )}
        <div className="rounded-card border border-line bg-white p-7">
          <h2 className="mb-4 text-lg font-bold">
            {used.length > 0 ? "Designs used in this project" : "Like this project?"}
          </h2>
          <ul className="mb-6 divide-y divide-line">
            {used.map((d) => (
              <li key={d.slug}>
                <Link href={designHref(d)} className="flex items-center gap-4 py-3 hover:underline">
                  <Photo src={d.images[0]} alt="" sizes="72px" className="h-14 w-18 shrink-0" />
                  <span>
                    <strong className="block">{d.name}</strong>
                    <span className="text-sm text-muted">From {lkr(d.priceFrom)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href={`/contact?service=${project.service}`} className="w-full">
            Get a similar quote
          </ButtonLink>
        </div>
      </section>

      <nav
        aria-label="Projects"
        className="container-site flex flex-wrap justify-between gap-4 border-t border-line py-6 font-semibold text-green"
      >
        <Link href="/projects" className="inline-flex min-h-11 items-center hover:underline">
          ← All projects
        </Link>
        {next !== project && (
          <Link href={`/projects/${next.slug}`} className="inline-flex min-h-11 items-center hover:underline">
            Next: {next.name} →
          </Link>
        )}
      </nav>
    </>
  );
}
