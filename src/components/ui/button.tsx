import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-7 text-base font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary: "border-green bg-green text-white hover:border-forest hover:bg-forest",
  secondary: "border-green bg-transparent text-green hover:bg-green hover:text-white",
  "dark-primary": "border-sand bg-sand text-ink hover:border-gold hover:bg-gold",
  "dark-secondary": "border-white/40 bg-transparent text-white hover:bg-white/10",
};

export type ButtonVariant = keyof typeof variants;

function classes(variant: ButtonVariant, className?: string) {
  return [base, variants[variant], className].filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={classes(variant, className)} {...props} />;
}

/** Same look as Button, for navigation. */
export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; className?: string }) {
  return <Link className={classes(variant, className)} {...props} />;
}

export function TextLink({
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { className?: string }) {
  return (
    <Link
      className={[
        "inline-flex min-h-11 items-center gap-1 font-semibold text-green hover:underline",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children} <span aria-hidden="true">→</span>
    </Link>
  );
}
