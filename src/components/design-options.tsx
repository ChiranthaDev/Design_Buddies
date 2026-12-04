"use client";

import { useState } from "react";
import { ChatIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { SaveButton } from "@/components/save-button";
import { ButtonLink } from "@/components/ui/button";
import { useSite } from "@/components/site-context";
import { getCategory, options, swatches } from "@/data/catalog";
import type { Design } from "@/data/types";
import { whatsapp } from "@/lib/site";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <Photo
        src={images[current]}
        alt={`${name}, photo ${current + 1} of ${images.length}`}
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="aspect-[4/3]"
        eager
      />
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className={`rounded-card outline-2 outline-solid ${i === current ? "outline-green" : "outline-transparent"}`}
            >
              <Photo src={src} alt="" sizes="15vw" className="aspect-[4/3] min-h-11 w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function DesignOptions({ design }: { design: Design }) {
  const { details } = useSite();
  const category = getCategory(design.category)!;
  // The design's own finish and layout come first, even if they are not standard.
  const finishes = [...new Set([design.colour, ...options[category.slug].finishes])];
  const layouts = [...new Set([design.layout, ...options[category.slug].layouts])];
  const [finish, setFinish] = useState(design.colour);
  const [layout, setLayout] = useState(design.layout);

  const query = new URLSearchParams({
    service: category.service,
    design: design.slug,
    finish,
    layout,
  });

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-3">
          <strong>Finish:</strong> <span className="text-muted">{finish}</span>
        </legend>
        <div className="flex flex-wrap gap-4">
          {finishes.map((f) => (
            <button
              key={f}
              type="button"
              title={f}
              aria-label={f}
              aria-pressed={f === finish}
              onClick={() => setFinish(f)}
              style={{ background: swatches[f] }}
              className={`size-11 rounded-full border-3 border-cream outline-2 outline-solid ${f === finish ? "outline-green" : "outline-line"}`}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-bold">
          {design.category === "kitchens" ? "Layout" : "Type"}
        </legend>
        <div className="flex flex-wrap gap-3">
          {layouts.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === layout}
              onClick={() => setLayout(l)}
              className={`min-h-11 rounded-card border px-5 text-sm font-semibold ${l === layout ? "border-forest bg-forest text-white" : "border-line bg-white"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <ButtonLink href={`/contact?${query}`} className="sm:col-span-2">
          Request a quote for this {category.singular}
        </ButtonLink>
        <SaveButton slug={design.slug} label="Save to quote list" className="bg-white px-4!" />
        <a
          href={whatsapp(details, `Hi Design Buddies, I'm interested in the ${design.name} (${finish}, ${layout}).`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line px-4 font-semibold hover:border-green"
        >
          <ChatIcon size={18} /> Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}
