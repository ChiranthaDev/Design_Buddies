"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="flex flex-col gap-4 rounded-card border border-line bg-white p-6">
      <h2 className="text-lg font-bold">Change password</h2>
      <Field id="current" name="current" label="Current password" type="password" autoComplete="current-password" required />
      <Field id="next" name="next" label="New password (at least 10 characters)" type="password" autoComplete="new-password" minLength={10} required />
      <Field id="repeat" name="repeat" label="New password again" type="password" autoComplete="new-password" required />
      <p role="alert" className={`text-sm font-semibold ${state?.ok ? "text-green" : "text-red-700"}`}>
        {state?.message}
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}
