"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { submitLead, type LeadState } from "@/app/actions";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui/button";
import { useSavedDesigns, useSite } from "@/components/site-context";
import { serviceLabels } from "@/data/labels";
import { clearSaved, toggleSaved } from "@/lib/quote-list";
import { whatsapp } from "@/lib/site";

const initial: LeadState = { ok: false, message: "", errors: {} };
const control =
  "min-h-12 w-full rounded-card border border-line bg-white px-4 text-base font-normal text-ink";
const labelClass = "flex flex-col gap-2 text-sm font-semibold";
const stepNames = ["Your project", "Details", "Contact"];

export function QuoteForm() {
  const params = useSearchParams();
  const saved = useSavedDesigns();
  const { details, designs } = useSite();
  const heading = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const [step, setStep] = useState(0);
  const [serviceError, setServiceError] = useState("");
  const [removed, setRemoved] = useState(false);
  const [services, setServices] = useState<string[]>(() => {
    const s = params.get("service");
    return s && s in serviceLabels ? [s] : [];
  });
  const [state, action, pending] = useActionState(async (prev: LeadState, form: FormData) => {
    const result = await submitLead(prev, form);
    if (result.ok) clearSaved();
    else if (result.errors.services) setStep(0);
    return result;
  }, initial);

  const linked = designs.find((d) => d.slug === params.get("design"));
  const chosen = [...new Set([...(linked && !removed ? [linked] : []), ...saved])];

  const preference =
    linked && !removed
      ? [params.get("finish"), params.get("layout")].filter(Boolean).join(", ").slice(0, 80)
      : "";

  // Move keyboard and screen-reader focus to the new step.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step]);

  function next() {
    if (step === 0 && services.length === 0) {
      setServiceError("Please choose at least one service.");
      return;
    }
    setServiceError("");
    setStep(step + 1);
  }

  if (state.ok)
    return (
      <div role="status" className="flex flex-col gap-4 rounded-card border border-line bg-white p-6 lg:p-9">
        <h2 className="text-h3">Thank you, we&apos;ve received your request.</h2>
        <p className="text-muted">
          We&apos;ll contact you within one working day to arrange a free site visit. Have photos
          of your space?{" "}
          <a
            href={whatsapp(details, "Hi Design Buddies, I just sent a quote request. Here are photos of my space:")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-green underline"
          >
            Send them on WhatsApp
          </a>
          .
        </p>
      </div>
    );

  return (
    <div className="flex flex-col gap-7">
      <ol className="grid grid-cols-3 gap-2">
        {stepNames.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? "step" : undefined}
            className={`border-t-4 pt-2 text-sm font-semibold ${i <= step ? "border-green text-ink" : "border-line text-muted"}`}
          >
            {i + 1}. {name}
          </li>
        ))}
      </ol>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 2) {
            next();
            return;
          }
          const data = new FormData(e.currentTarget);
          if (preference)
            data.set("notes", `[${linked?.name}: ${preference}] ${data.get("notes")}`);
          startTransition(() => action(data));
        }}
        className="rounded-card border border-line bg-white p-5 lg:p-9"
      >
        <input type="hidden" name="kind" value="quote" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <p ref={heading} tabIndex={-1} className="sr-only">
          Step {step + 1} of 3: {stepNames[step]}
        </p>

        <div hidden={step !== 0} className="space-y-7">
          <fieldset>
            <legend className="mb-3 text-lg font-semibold">
              What do you need?{" "}
              <span className="text-base font-normal text-muted">Choose all that apply</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(serviceLabels).map(([key, label]) => (
                <label
                  key={key}
                  className={`flex min-h-15 cursor-pointer items-center gap-3 rounded-card border-2 px-4 py-2 font-semibold ${services.includes(key) ? "border-green bg-green/5" : "border-line"}`}
                >
                  <input
                    type="checkbox"
                    name="services"
                    value={key}
                    checked={services.includes(key)}
                    onChange={() =>
                      setServices((s) =>
                        s.includes(key) ? s.filter((v) => v !== key) : [...s, key],
                      )
                    }
                    className="size-5 shrink-0 accent-green"
                  />
                  {label}
                </label>
              ))}
            </div>
            <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
              {serviceError || state.errors.services}
            </p>
          </fieldset>

          {chosen.length > 0 && (
            <div className="rounded-card bg-cream p-5">
              <p className="mb-3 text-sm font-bold">From your quote list ({chosen.length})</p>
              <ul className="flex flex-wrap gap-3">
                {chosen.map((d) => (
                  <li key={d.slug} className="flex items-center gap-3 rounded-card bg-white p-2">
                    <input type="hidden" name="designs" value={d.slug} />
                    <Photo src={d.images[0]} alt="" sizes="56px" className="h-10 w-14" />
                    <span className="text-sm font-semibold">{d.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${d.name}`}
                      onClick={() => {
                        if (d.slug === linked?.slug) setRemoved(true);
                        if (saved.includes(d)) toggleSaved(d.slug);
                      }}
                      className="flex size-11 items-center justify-center text-lg text-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
              {preference && (
                <p className="mt-3 text-sm text-muted">
                  {linked?.name}: {preference}
                </p>
              )}
            </div>
          )}

          <label className={labelClass}>
            Property type
            <select name="property" className={control}>
              <option>House</option>
              <option>Apartment</option>
              <option>Office</option>
              <option>Shop or commercial</option>
              <option>Other</option>
            </select>
          </label>
        </div>

        <div hidden={step !== 1} className="space-y-5">
          <label className={labelClass}>
            Approximate size or measurements (optional)
            <input name="size" maxLength={120} placeholder="e.g. kitchen 10 × 12 ft" className={control} />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Budget
              <select name="budget" className={control}>
                <option>Not sure yet</option>
                <option>Under LKR 350,000</option>
                <option>LKR 350,000 – 1,000,000</option>
                <option>Over LKR 1,000,000</option>
              </select>
            </label>
            <label className={labelClass}>
              When would you like to start?
              <select name="timeline" className={control}>
                <option>As soon as possible</option>
                <option>In 1–3 months</option>
                <option>In 3–6 months</option>
                <option>Just planning</option>
              </select>
            </label>
          </div>
          <label className={labelClass}>
            Anything else we should know? (optional)
            <textarea name="notes" rows={4} maxLength={1900} className={`${control} py-3`} />
          </label>
        </div>

        <div hidden={step !== 2} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Your name
              <input
                name="name"
                autoComplete="name"
                maxLength={80}
                aria-invalid={!!state.errors.name}
                className={control}
              />
              {state.errors.name && <span className="text-red-700">{state.errors.name}</span>}
            </label>
            <label className={labelClass}>
              Phone
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="07X XXX XXXX"
                aria-invalid={!!state.errors.phone}
                className={control}
              />
              {state.errors.phone && <span className="text-red-700">{state.errors.phone}</span>}
            </label>
            <label className={labelClass}>
              Email (optional)
              <input
                name="email"
                type="email"
                autoComplete="email"
                aria-invalid={!!state.errors.email}
                className={control}
              />
              {state.errors.email && <span className="text-red-700">{state.errors.email}</span>}
            </label>
            <label className={labelClass}>
              Town or area (optional)
              <input name="area" autoComplete="address-level2" maxLength={120} className={control} />
            </label>
          </div>
          <label className={labelClass}>
            How should we contact you?
            <select name="contactBy" className={control}>
              <option>Phone call</option>
              <option>WhatsApp</option>
              <option>Email</option>
            </select>
          </label>
        </div>

        <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
          {state.message}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-6">
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={pending}>
            {step < 2 ? "Continue →" : pending ? "Sending…" : "Send request"}
          </Button>
        </div>
      </form>
    </div>
  );
}
