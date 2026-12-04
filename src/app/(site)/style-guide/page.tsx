import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignCard } from "@/components/design-card";
import { Button, TextLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Field } from "@/components/ui/field";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false, follow: false },
};

const colours = [
  { name: "Forest", hex: "#1E2A21", use: "Header, dark bands", swatch: "bg-forest" },
  { name: "Green", hex: "#2F4A36", use: "Primary buttons, links", swatch: "bg-green" },
  { name: "Sand", hex: "#E6CFA7", use: "CTA on dark", swatch: "bg-sand" },
  { name: "Gold", hex: "#D9B98A", use: "Accents on dark", swatch: "bg-gold" },
  { name: "Bronze", hex: "#8A5F2E", use: "Eyebrows on light", swatch: "bg-bronze" },
  { name: "Cream", hex: "#F6F1E9", use: "Page background", swatch: "bg-cream" },
  { name: "Linen", hex: "#EFE6D8", use: "Alt sections", swatch: "bg-linen" },
  { name: "Ink", hex: "#1B1F1A", use: "Body text", swatch: "bg-ink" },
];

export default async function StyleGuidePage() {
  // For designers and developers only.
  if (process.env.NODE_ENV === "production") notFound();
  const { designs } = await getContent();
  return (
    <div className="container-site flex flex-col gap-14 py-12 lg:py-20">
      <header className="flex flex-col gap-3">
        <Eyebrow>Design Buddies · UI foundations</Eyebrow>
        <h1 className="text-h2 lg:text-display">Style guide</h1>
      </header>

      <section className="flex flex-col gap-5">
        <Eyebrow>Colour</Eyebrow>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {colours.map((c) => (
            <li key={c.name}>
              <div className={`h-24 rounded-card border border-line ${c.swatch}`} />
              <p className="mt-2 text-sm font-bold">{c.name}</p>
              <p className="text-sm text-muted">
                {c.hex} · {c.use}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-14 lg:grid-cols-2">
        <section className="flex flex-col gap-5">
          <Eyebrow>Type · Plus Jakarta Sans</Eyebrow>
          <p className="text-h2 lg:text-display">Your dream space</p>
          <p className="text-h2">Real transformations</p>
          <p className="text-h3">Olive island kitchen</p>
          <Eyebrow>Our projects</Eyebrow>
          <p className="text-lg">
            Designed, made and installed by one team, from first sketch to final fitting.
          </p>
          <p className="text-sm text-muted">
            Minimum text size on the site. Never below 13px.
          </p>
        </section>

        <section className="flex flex-col gap-5">
          <Eyebrow>Buttons & controls</Eyebrow>
          <div className="flex flex-wrap items-center gap-4">
            <Button>Primary · Get a quote</Button>
            <Button variant="secondary">Secondary</Button>
            <TextLink href="/style-guide">Text link</TextLink>
          </div>
          <div className="flex flex-wrap gap-4 rounded-card bg-forest p-5">
            <Button variant="dark-primary">On dark · Primary</Button>
            <Button variant="dark-secondary">On dark · Secondary</Button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Chip active>Chip · active</Chip>
            <Chip>Chip · default</Chip>
          </div>
          <div className="max-w-md">
            <Field id="sample" label="Field label" placeholder="Placeholder text" />
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-5">
        <Eyebrow>Card</Eyebrow>
        <div className="max-w-xs">
          {designs[0] && <DesignCard design={designs[0]} />}
        </div>
      </section>
    </div>
  );
}
