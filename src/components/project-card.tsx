import Link from "next/link";
import { Photo } from "@/components/photo";
import type { Project } from "@/data/types";
import { ph } from "@/lib/site";

export function ProjectCard({
  project,
  className = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: {
  project: Project;
  className?: string;
  sizes?: string;
}) {
  return (
    <Link href={`/projects/${project.slug}`} className="group flex flex-col gap-3">
      <Photo src={project.images[0]} alt="" sizes={sizes} className={className} />
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-h3 group-hover:underline">{project.name}</h3>
          <span className="text-sm text-muted">{ph(project.year, "Year")}</span>
        </div>
        <p className="text-sm text-muted">
          {[ph(project.area, "Area"), project.scope].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}
