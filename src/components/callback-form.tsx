"use client";

import { startTransition, useActionState } from "react";
import { submitLead, type LeadState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { serviceLabels } from "@/data/labels";

const initial: LeadState = { ok: false, message: "", errors: {} };
const control =
  "min-h-12 w-full rounded-card border border-white/30 bg-green/40 px-4 text-base text-white placeholder:text-white/60";

export function CallbackForm() {
  const [state, action, pending] = useActionState(submitLead, initial);

  if (state.ok)
    return (
      <p role="status" className="rounded-card border border-white/20 p-6 text-lg text-white">
        Thank you. We&apos;ve received your request and will call you within one working day.
      </p>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid items-start gap-4 sm:grid-cols-3"
    >
      <input type="hidden" name="kind" value="callback" />
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <label className="flex flex-col gap-2 text-sm font-semibold text-white">
        Your name
        <input
          name="name"
          autoComplete="name"
          placeholder="e.g. Nimal Perera"
          aria-invalid={!!state.errors.name}
          className={control}
        />
        {state.errors.name && <span className="text-sand">{state.errors.name}</span>}
      </label>
      <label className="flex flex-col gap-2 text-sm font-semibold text-white">
        Phone
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="07X XXX XXXX"
          aria-invalid={!!state.errors.phone}
          className={control}
        />
        {state.errors.phone && <span className="text-sand">{state.errors.phone}</span>}
      </label>
      <label className="flex flex-col gap-2 text-sm font-semibold text-white">
        I&apos;m interested in
        <select name="services" className={control}>
          {Object.entries(serviceLabels).map(([key, label]) => (
            <option key={key} value={key} className="text-ink">
              {label}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" variant="dark-primary" disabled={pending} className="px-4! whitespace-nowrap">
        {pending ? "Sending…" : "Request a callback"}
      </Button>
      <p role="alert" className="self-center text-sm text-sand sm:col-span-2">
        {state.message}
      </p>
    </form>
  );
}
