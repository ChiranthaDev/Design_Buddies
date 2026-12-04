import type { ComponentProps } from "react";

export function Chip({
  active = false,
  className,
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={[
        "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold whitespace-nowrap transition-colors",
        active
          ? "border-forest bg-forest text-white"
          : "border-line bg-white text-ink hover:border-green",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
