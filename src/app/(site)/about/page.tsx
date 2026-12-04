import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getContent } from "@/lib/content";
import { directions, ph, showPlaceholders } from "@/lib/site";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Design Buddies designs, makes and installs interiors, kitchens, wardrobes and aluminium doors & windows in Sri Lanka.",
};

const values = [
  {
    title: "Design",
    text: "We start with how you live — then plan every centimetre around it, in 3D, before anything is built.",
  },
  {
    title: "Create",
    text: "Our own team builds and installs, so the finished room matches the design you approved.",
  },
  {
    title: "Inspire",
    text: "Spaces that feel calm, warm and personal — homes you're proud to come back to.",
  },
];

export default async function AboutPage() {
  const { details, team } = await getContent();
  const numbers = [
    { label: "Projects completed", value: ph(details.statProjects, "100+") },
    { label: "Years in business", value: ph(details.statYears, "5+") },
    { label: "In-house craftsmen", value: ph(details.statCraftsmen, "XX") },
    { label: "Workmanship warranty", value: ph(details.statWarranty, "X yrs") },
  ].filter((n) => n.value);
  const people = team.filter((m) => m.name || showPlaceholders);
  const hours = ph(details.hours, "Opening hours");

  return (
    <>
      <section className="container-site grid items-center gap-10 pt-8 pb-16 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-4">
          <Breadcrumbs current="About us" />
          <Eyebrow>About Design Buddies</Eyebrow>
          <h1 className="title">We design homes the way we&apos;d want to live in them.</h1>
          <p className="text-lg text-muted">
            {ph(details.foundingStory, "Your founding story in two or three sentences") ||
              "Interiors, kitchens, wardrobes and aluminium doors & windows — designed, made and installed in Sri Lanka by one team."}
          </p>
        </div>
        <Photo
          src="/images/sage-kitchen-2.jpg"
          alt="Sage kitchen by Design Buddies"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[5/4]"
          eager
        />
      </section>

      {numbers.length > 0 && (
        <section className="bg-forest text-white">
          <dl className="container-site grid grid-cols-2 gap-8 py-14 lg:grid-cols-4">
            {numbers.map((n) => (
              <div key={n.label}>
                <dt className="text-sm text-white/80">{n.label}</dt>
                <dd className="text-[2.5rem] font-medium text-sand">{n.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="container-site section">
        <div className="mb-10 flex flex-col gap-3">
          <Eyebrow>What we stand for</Eyebrow>
          <h2 className="heading">Design. Create. Inspire.</h2>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {values.map((v, i) => (
            <li key={v.title} className="rounded-card border border-line bg-white p-8">
              <p className="text-sm font-bold text-bronze">0{i + 1}</p>
              <h3 className="text-h3">{v.title}</h3>
              <p className="mt-1 text-muted">{v.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {people.length > 0 && (
        <section className="border-y border-line bg-white">
          <div className="container-site section">
            <h2 className="heading mb-8">The people behind your project</h2>
            <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {people.map((m, i) => (
                <li key={i}>
                  {m.photo ? (
                    <Photo src={m.photo} alt={m.name} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/5]" />
                  ) : (
                    <div className="flex aspect-[4/5] items-center justify-center rounded-card border border-dashed border-gold bg-linen text-sm text-muted">
                      {showPlaceholders && "[Team photo]"}
                    </div>
                  )}
                  <p className="mt-3 font-bold">{ph(m.name, "Name")}</p>
                  <p className="text-sm text-muted">{m.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="container-site section grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
        <Photo
          src="/images/graphite-kitchen-drawers.jpg"
          alt="Graphite gloss drawers with pull-out racks"
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="aspect-[3/2]"
        />
        <div className="flex flex-col gap-4">
          <Eyebrow>Visit our showroom</Eyebrow>
          <h2 className="heading">See and touch the finishes</h2>
          <p className="text-muted">
            Compare board colours, worktops, handles and aluminium profiles in person, and talk
            through your plans with a designer.
          </p>
          <div>
            <p className="font-bold">{details.address}</p>
            {hours && <p className="text-muted">{hours}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book a showroom visit</ButtonLink>
            <ButtonLink href={directions(details)} target="_blank" rel="noopener noreferrer" variant="secondary">
              Get directions
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
