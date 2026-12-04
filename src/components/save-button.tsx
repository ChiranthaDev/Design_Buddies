"use client";

import { HeartIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { toggleSaved, useQuoteList } from "@/lib/quote-list";

export function SaveHeart({ slug, name }: { slug: string; name: string }) {
  const saved = useQuoteList().includes(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${name} to quote list`}
      onClick={() => toggleSaved(slug)}
      className={`absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-white text-green ${saved ? "[&_svg]:fill-current" : ""}`}
    >
      <HeartIcon size={20} />
    </button>
  );
}

export function SaveButton({
  slug,
  label = "Add to quote",
  className,
}: {
  slug: string;
  label?: string;
  className?: string;
}) {
  const saved = useQuoteList().includes(slug);
  return (
    <Button
      variant="secondary"
      aria-pressed={saved}
      onClick={() => toggleSaved(slug)}
      className={className}
    >
      {saved ? "Saved ✓" : label}
    </Button>
  );
}
