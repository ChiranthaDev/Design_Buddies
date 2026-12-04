"use client";

import { useState } from "react";
import { DesignCard } from "@/components/design-card";
import { ButtonLink } from "@/components/ui/button";
import { useSavedDesigns, useSite } from "@/components/site-context";
import { swatches, type CategorySlug } from "@/data/catalog";
import type { Design } from "@/data/types";

const prices = [
  { id: "low", label: "Under LKR 350,000", test: (p: number) => p < 350000 },
  {
    id: "mid",
    label: "LKR 350,000 – 1,000,000",
    test: (p: number) => p >= 350000 && p <= 1000000,
  },
  { id: "high", label: "Over LKR 1,000,000", test: (p: number) => p > 1000000 },
];

type Key = "style" | "layout" | "colour";
type Filters = Record<Key, string[]> & { price: string };
const none: Filters = { style: [], layout: [], colour: [], price: "" };

const sorters: Record<string, (a: Design, b: Design) => number> = {
  featured: () => 0,
  low: (a, b) => a.priceFrom - b.priceFrom,
  high: (a, b) => b.priceFrom - a.priceFrom,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function CollectionBrowser({ category }: { category: CategorySlug }) {
  const all = useSite().designs.filter((d) => d.category === category);
  const [filters, setFilters] = useState<Filters>(none);
  const [sort, setSort] = useState("featured");
  const [open, setOpen] = useState(false);

  const values = (key: Key) => [...new Set(all.map((d) => d[key]))];
  const toggle = (key: Key, value: string) =>
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));

  const keys: Key[] = ["style", "layout", "colour"];
  const shown = all
    .filter((d) => keys.every((k) => filters[k].length === 0 || filters[k].includes(d[k])))
    .filter((d) => prices.find((p) => p.id === filters.price)?.test(d.priceFrom) ?? true)
    .sort(sorters[sort]);

  // A filter with a single choice cannot narrow anything, so it is left out.
  const usedPrices = prices.filter((p) => all.some((d) => p.test(d.priceFrom)));
  const hasFilters = usedPrices.length > 1 || keys.some((k) => values(k).length > 1);
  const active =
    keys.reduce((n, k) => n + filters[k].length, 0) + (filters.price ? 1 : 0);

  const checks = (key: "style" | "layout", title: string) =>
    values(key).length > 1 && (
      <fieldset>
        <legend className="mb-1 text-eyebrow text-bronze uppercase">{title}</legend>
        {values(key).map((value) => (
          <label key={value} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={filters[key].includes(value)}
              onChange={() => toggle(key, value)}
              className="size-5 accent-green"
            />
            {value}
            <span className="text-sm text-muted">
              ({all.filter((d) => d[key] === value).length})
            </span>
          </label>
        ))}
      </fieldset>
    );

  return (
    <div className={`grid gap-8 ${hasFilters ? "lg:grid-cols-[15rem_1fr]" : ""}`}>
      {hasFilters && (
        <div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="filters"
            onClick={() => setOpen(!open)}
            className="min-h-11 w-full rounded-full border border-line bg-white px-5 font-semibold lg:hidden"
          >
            {open ? "Hide filters" : "Filter"}
            {active > 0 && ` (${active})`}
          </button>
          <div
            id="filters"
            className={`${open ? "flex" : "hidden"} flex-col gap-6 pt-5 lg:flex lg:pt-0`}
          >
            {checks("style", "Style")}
            {checks("layout", "Layout")}
            {values("colour").length > 1 && (
              <fieldset>
                <legend className="mb-2 text-eyebrow text-bronze uppercase">Colour</legend>
                <div className="flex flex-wrap gap-3">
                  {values("colour").map((value) => (
                    <button
                      key={value}
                      type="button"
                      title={value}
                      aria-label={value}
                      aria-pressed={filters.colour.includes(value)}
                      onClick={() => toggle("colour", value)}
                      style={{ background: swatches[value] }}
                      className={`size-11 rounded-full border-3 border-cream outline-2 outline-solid ${filters.colour.includes(value) ? "outline-green" : "outline-line"}`}
                    />
                  ))}
                </div>
              </fieldset>
            )}
            {usedPrices.length > 1 && (
              <fieldset>
                <legend className="mb-1 text-eyebrow text-bronze uppercase">
                  Starting price
                </legend>
                {usedPrices.map((p) => (
                  <label key={p.id} className="flex min-h-11 items-center gap-3">
                    <input
                      type="radio"
                      name="price"
                      checked={filters.price === p.id}
                      onChange={() => setFilters((f) => ({ ...f, price: p.id }))}
                      className="size-5 accent-green"
                    />
                    {p.label}
                  </label>
                ))}
              </fieldset>
            )}
            {active > 0 && (
              <button
                type="button"
                onClick={() => setFilters(none)}
                className="min-h-11 self-start font-semibold text-green underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status">
            <strong>
              {shown.length} {shown.length === 1 ? "design" : "designs"}
            </strong>
            <span className="text-muted"> · {filters.style.join(", ") || "All styles"}</span>
          </p>
          <label className="flex items-center gap-3 text-sm text-muted">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="min-h-11 rounded-card border border-line bg-white px-3 text-base text-ink"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
        {shown.length === 0 ? (
          <p className="rounded-card border border-line bg-white p-8 text-center text-muted">
            No designs match these filters. Try clearing one.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((d) => (
              <DesignCard key={d.slug} design={d} detailed />
            ))}
          </div>
        )}
        <p className="text-sm text-muted">
          Prices are indicative starting points for a standard size. Your final quote follows a
          free site measurement.
        </p>
      </div>
    </div>
  );
}

/** Bar that stays at the bottom of the screen while designs are saved. */
export function SavedBar() {
  const count = useSavedDesigns().length;
  if (count === 0) return null;
  return (
    <div className="sticky bottom-[4.5625rem] z-20 border-t border-line bg-white lg:bottom-0">
      <div className="container-site flex items-center justify-between gap-4 py-3 lg:pr-24">
        <p>
          <strong>{count} saved to your quote list.</strong>{" "}
          <span className="hidden text-muted sm:inline">Request one quote for all of them.</span>
        </p>
        <ButtonLink href="/contact" className="shrink-0 px-5!">
          Request quote ({count})
        </ButtonLink>
      </div>
    </div>
  );
}
