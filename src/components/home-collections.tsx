"use client";

import { useState } from "react";
import { DesignCard } from "@/components/design-card";
import { Chip } from "@/components/ui/chip";
import { useSite } from "@/components/site-context";
import { categories, type CategorySlug } from "@/data/catalog";

export function HomeCollections() {
  const { designs } = useSite();
  const [active, setActive] = useState<CategorySlug>("kitchens");
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Choose a collection">
        {categories.map((c) => (
          <Chip key={c.slug} active={c.slug === active} onClick={() => setActive(c.slug)}>
            {c.label}
          </Chip>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
        {designs
          .filter((d) => d.category === active)
          .slice(0, 4)
          .map((d) => (
            <DesignCard key={d.slug} design={d} />
          ))}
      </div>
    </div>
  );
}
