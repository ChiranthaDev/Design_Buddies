import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CheckIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getContent } from "@/lib/content";
import { lkr, ph, whatsapp } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Interior design, kitchens, wardrobes and aluminium doors & windows, designed, made and installed by one team.",
};

export default async function ServicesPage() {
  const { details, faqs, services } = await getContent();
  const questions = faqs
    .map((f) => ({ ...f, a: ph(f.a, "Add your answer in the admin area") }))
    .filter((f) => f.a);

  return (
    <>
      <section className="container-site pt-8 lg:pt-12">
        <Breadcrumbs current="Services" />
        <div className="mt-5 flex max-w-3xl flex-col gap-4">
          <Eyebrow>Our services</Eyebrow>
          <h1 className="title">Designed, made and installed by one team</h1>
          <p className="text-lg text-muted">
            Choose a single service or combine them for a complete home. Either way, you get one
            designer, one quote and one schedule.
          </p>
        </div>
        <ul className="mt-8 flex flex-wrap gap-3">
          {services.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-sm font-semibold hover:border-green"
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {services.map((s, i) => {
        const facts = [
          { label: "Typical timeline", value: ph(s.timeline, "X–Y weeks") },
          {
            label: "Starting from",
            value: s.priceFrom ? lkr(s.priceFrom) : ph("", "price / unit"),
          },
        ].filter((f) => f.value);
        return (
          <section
            key={s.id}
            id={s.id}
            className="container-site grid scroll-mt-4 items-center gap-8 py-12 lg:grid-cols-2 lg:gap-14 lg:py-18"
          >
            <Photo
              src={s.image}
              alt={s.badge ? `${s.name}: ${s.badge}` : `${s.name} by Design Buddies`}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={`${s.id === "wardrobes" ? "aspect-[4/5]" : "aspect-[4/3]"} ${i % 2 ? "lg:order-2" : ""}`}
              badge={s.badge}
            />
            <div className="flex flex-col gap-5">
              <Eyebrow>
                0{i + 1} · {s.name}
              </Eyebrow>
              <h2 className="heading">{s.heading}</h2>
              <p className="text-muted">{s.text}</p>
              <div>
                <h3 className="mb-2 font-bold">What&apos;s included</h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {s.included.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-[0.9375rem]">
                      <span className="text-green">
                        <CheckIcon size={18} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {facts.length > 0 && (
                <dl className="flex gap-10 border-y border-line py-5">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="text-sm text-muted">{f.label}</dt>
                      <dd className="font-bold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/contact?service=${s.key}`}>{s.quoteLabel}</ButtonLink>
                <ButtonLink href={s.browseHref} variant="secondary">
                  {s.browseLabel}
                </ButtonLink>
              </div>
            </div>
          </section>
        );
      })}

      <section className="border-t border-line bg-white">
        <div className="container-site section grid gap-8 lg:grid-cols-[1fr_1.7fr]">
          <div className="flex flex-col gap-3">
            <Eyebrow>Questions</Eyebrow>
            <h2 className="heading">Before you get in touch</h2>
            <p className="text-muted">
              Can&apos;t find your answer?{" "}
              <a
                href={whatsapp(details)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-green underline"
              >
                Ask us on WhatsApp
              </a>
              .
            </p>
          </div>
          <div>
            {questions.map((f) => (
              <details key={f.q} className="border-b border-line">
                <summary className="min-h-11 cursor-pointer py-5 font-bold">{f.q}</summary>
                <p className="pb-5 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-forest text-white">
        <div className="container-site flex flex-col gap-7 py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[2rem] font-semibold tracking-tight">Not sure where to start?</h2>
            <p className="mt-2 text-white/80">
              Book a free site visit. We&apos;ll measure, talk through ideas and recommend the right
              mix of services.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact" variant="dark-primary">
              Book a free site visit
            </ButtonLink>
            <ButtonLink href={whatsapp(details)} target="_blank" rel="noopener noreferrer" variant="dark-secondary">
              WhatsApp {details.phone}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
