"use client";

import { useActionState } from "react";
import {
  beginTwoStepAction,
  finishTwoStepAction,
  stopTwoStepAction,
  type Notice,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

const code = {
  name: "code",
  label: "6-digit code",
  inputMode: "numeric",
  autoComplete: "one-time-code",
  maxLength: 7,
  required: true,
} as const;

function Message({ notice }: { notice: Notice }) {
  return (
    <p role="alert" className={`text-sm font-semibold ${notice?.ok ? "text-green" : "text-red-700"}`}>
      {notice?.message}
    </p>
  );
}

export function TwoStep({ on }: { on: boolean }) {
  const [setup, begin, beginning] = useActionState(beginTwoStepAction, {});
  const [finished, finish, finishing] = useActionState(finishTwoStepAction, null);
  const [stopped, stop, stopping] = useActionState(stopTwoStepAction, null);
  const box = "flex flex-col gap-4";

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-6">
      <h2 className="text-lg font-bold">
        Two-step login:{" "}
        <span className={on ? "text-green" : "text-red-700"}>{on ? "on" : "off"}</span>
      </h2>
      {on ? (
        <form action={stop} className={box}>
          <p className="text-sm text-muted">
            Logging in needs your password and a code from your phone. To turn this off, confirm
            both.
          </p>
          <Field id="stop-password" name="password" label="Password" type="password" autoComplete="current-password" required />
          <Field id="stop-code" {...code} />
          <Message notice={stopped} />
          <Button type="submit" variant="secondary" disabled={stopping}>
            Turn off
          </Button>
        </form>
      ) : setup.secret ? (
        <form action={finish} className={box}>
          <ol className="list-inside list-decimal space-y-1 text-sm">
            <li>Install Google Authenticator or Microsoft Authenticator on your phone.</li>
            <li>In the app, add an account and scan this picture.</li>
            <li>Type the 6-digit code it shows.</li>
          </ol>
          {/* A generated data image, so the image resizer is not used. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qr} alt="QR code for your authenticator app" width={220} height={220} />
          <p className="text-sm text-muted">
            Cannot scan? Enter this key:{" "}
            <code className="font-semibold wrap-anywhere text-ink">{setup.secret}</code>
          </p>
          <Field id="finish-code" {...code} />
          <Message notice={finished} />
          <Button type="submit" disabled={finishing}>
            Turn on
          </Button>
        </form>
      ) : (
        <form action={begin} className={box}>
          <p className="text-sm text-muted">
            Adds a code from your phone to the login, so a guessed or stolen password is not enough
            to get in.
          </p>
          <Field id="begin-password" name="password" label="Password" type="password" autoComplete="current-password" required />
          <Message notice={setup.error ? { ok: false, message: setup.error } : stopped} />
          <Button type="submit" disabled={beginning}>
            Set up two-step login
          </Button>
        </form>
      )}
    </section>
  );
}
