"use client";

import { createContext, useContext } from "react";
import type { Design, Details } from "@/data/types";
import { useQuoteList } from "@/lib/quote-list";

type Site = { details: Details; designs: Design[] };

const SiteContext = createContext<Site | null>(null);

/** Shares the content from the database with interactive components. */
export function SiteProvider({ children, ...site }: Site & { children: React.ReactNode }) {
  return <SiteContext value={site}>{children}</SiteContext>;
}

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite must be used inside SiteProvider");
  return site;
}

/** Saved designs that are still on the website. */
export function useSavedDesigns() {
  const { designs } = useSite();
  return useQuoteList().flatMap((slug) => designs.find((d) => d.slug === slug) ?? []);
}
