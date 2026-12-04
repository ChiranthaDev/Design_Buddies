"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/photo";
import { ProjectCard } from "@/components/project-card";
import { Chip } from "@/components/ui/chip";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { Project } from "@/data/types";
import { ph } from "@/lib/site";

export function ProjectsBrowser({ projects }: { projects: Project[] }) {
  const groups = ["All", ...new Set(projects.map((p) => p.group))];
  const [group, setGroup] = useState("All");
  const shown = projects.filter((p) => group === "All" || p.group === group);
  const [featured, ...rest] = shown;
  const tags = [
    ph(featured.area, "Area"),
    featured.scope,
    ph(featured.duration, "X weeks"),
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter projects">
        {groups.map((g) => (
          <Chip key={g} active={g === group} onClick={() => setGroup(g)}>
            {g}
          </Chip>
        ))}
      </div>

      <article className="grid overflow-hidden rounded-card bg-forest text-white lg:grid-cols-[1.28fr_1fr]">
        <Photo
          src={featured.images[0]}
          alt={featured.name}
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="aspect-[3/2] rounded-none"
          eager
        />
        <div className="flex flex-col items-start justify-center gap-4 p-6 lg:p-12">
          <Eyebrow onDark>Featured project</Eyebrow>
          <h2 className="text-[2rem] leading-tight font-semibold tracking-tight lg:text-[2.25rem]">
            {featured.name}
          </h2>
          <p className="text-white/80">{featured.summary}</p>
          <ul className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <li key={t} className="rounded-full border border-white/25 px-3 py-1 text-sm">
                {t}
              </li>
            ))}
          </ul>
          <Link
            href={`/projects/${featured.slug}`}
            className="inline-flex min-h-11 items-center font-semibold text-sand hover:underline"
          >
            See the project →
          </Link>
        </div>
      </article>

      <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </div>
  );
}
