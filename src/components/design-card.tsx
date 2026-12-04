import Link from "next/link";
import { Photo } from "@/components/photo";
import { SaveButton, SaveHeart } from "@/components/save-button";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { designHref } from "@/data/catalog";
import type { Design } from "@/data/types";
import { lkr } from "@/lib/site";

const small = "px-3! text-[0.9375rem]!";

export function DesignCard({ design, detailed = false }: { design: Design; detailed?: boolean }) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-line bg-white">
      <Link href={designHref(design)} tabIndex={-1} aria-hidden="true">
        <Photo
          src={design.images[0]}
          alt=""
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] rounded-none"
        />
      </Link>
      <SaveHeart slug={design.slug} name={design.name} />
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <Eyebrow>
          {design.style} · {design.layout}
        </Eyebrow>
        <h3 className="text-h3">
          <Link href={designHref(design)} className="hover:underline">
            {design.name}
          </Link>
        </h3>
        {detailed && <p className="text-sm text-muted">{design.summary}</p>}
        <p className="mt-auto pt-2 text-sm text-muted">
          From <strong className="text-base font-bold text-ink">{lkr(design.priceFrom)}</strong>
        </p>
        {detailed ? (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <ButtonLink href={designHref(design)} className={small}>
              View details
            </ButtonLink>
            <SaveButton slug={design.slug} className={small} />
          </div>
        ) : (
          <ButtonLink href={designHref(design)} className={`mt-2 ${small}`}>
            View & get quote
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
