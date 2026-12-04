import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteForm } from "@/components/quote-form";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getContent } from "@/lib/content";
import { directions, ph, telHref, whatsapp } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request a quote",
  description: "Tell us about your project and we'll arrange a free site visit.",
};

export default async function ContactPage() {
  const { details } = await getContent();
  const hours = ph(details.hours, "Opening hours");
  return (
    <div className="container-site grid grid-cols-1 gap-10 pt-10 pb-20 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-4">
        <Eyebrow>Request a quote</Eyebrow>
        <h1 className="title">Tell us about your project</h1>
        <p className="mb-4 text-lg text-muted">
          Takes about two minutes. We&apos;ll reply within one working day to arrange a free site
          visit.
        </p>
        <Suspense fallback={<div className="min-h-[46rem] rounded-card border border-line bg-white sm:min-h-[34rem]" />}>
          <QuoteForm />
        </Suspense>
      </div>

      <aside className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-card bg-forest p-7 text-white">
          <h2 className="text-h3">Prefer to talk?</h2>
          <p className="text-white/80">Speak to a designer now, or send photos of your space.</p>
          <ButtonLink href={telHref(details.phone)} variant="dark-primary" className="px-4!">
            Call {details.phone}
          </ButtonLink>
          <ButtonLink href={whatsapp(details)} target="_blank" rel="noopener noreferrer" variant="dark-secondary">
            Chat on WhatsApp
          </ButtonLink>
        </div>
        <div className="flex flex-col gap-3 rounded-card border border-line bg-white p-7">
          <h2 className="text-h3">Showroom</h2>
          <p>{details.address}</p>
          <p className="text-muted">
            {hours && (
              <>
                {hours}
                <br />
              </>
            )}
            <a href={`mailto:${details.email}`} className="wrap-anywhere underline hover:text-green">
              {details.email}
            </a>
          </p>
          <ButtonLink href={directions(details)} target="_blank" rel="noopener noreferrer" variant="secondary">
            Open in Google Maps
          </ButtonLink>
        </div>
        <div className="rounded-card bg-linen p-7 text-[0.9375rem]">
          <h2 className="mb-1 font-bold">What happens next</h2>
          <ol className="list-inside list-decimal space-y-1">
            <li>We call within one working day</li>
            <li>Free site visit & measurement</li>
            <li>3D design and itemised quote</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
