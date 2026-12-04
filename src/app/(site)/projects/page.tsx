import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProjectsBrowser } from "@/components/projects-browser";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getContent } from "@/lib/content";
import { ph } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Kitchens, wardrobes and aluminium doors & windows by Design Buddies.",
};

export default async function ProjectsPage() {
  const { details, projects } = await getContent();
  const numbers = [
    { label: "Projects completed", value: ph(details.statProjects, "100+") },
    { label: "Years in business", value: ph(details.statYears, "5+") },
  ].filter((n) => n.value);

  return (
    <>
      <div className="container-site flex flex-col gap-8 pt-8 pb-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-4">
            <Breadcrumbs current="Projects" />
            <Eyebrow>Our work</Eyebrow>
            <h1 className="title">Real homes. Real transformations.</h1>
            <p className="text-lg text-muted">
              A selection of work we&apos;ve designed, built and installed.
            </p>
          </div>
          {numbers.length > 0 && (
            <dl className="flex gap-10">
              {numbers.map((n) => (
                <div key={n.label}>
                  <dt className="text-sm text-muted">{n.label}</dt>
                  <dd className="text-[2rem] font-bold">{n.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {projects.length > 0 && <ProjectsBrowser projects={projects} />}
      </div>
      <section className="bg-linen">
        <div className="container-site flex flex-col gap-6 py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[2rem] font-semibold tracking-tight">
              Imagine your home here next.
            </h2>
            <p className="mt-2 text-muted">
              Tell us about your space and we&apos;ll show you what&apos;s possible — free site
              visit, no obligation.
            </p>
          </div>
          <ButtonLink href="/contact" className="self-start">
            Start your project
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
