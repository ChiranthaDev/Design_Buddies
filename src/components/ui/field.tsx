import type { ComponentProps } from "react";

export function Field({
  label,
  id,
  ...props
}: ComponentProps<"input"> & { label: string; id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        className="min-h-12 rounded-card border border-line bg-white px-4 text-base text-ink placeholder:text-muted"
        {...props}
      />
    </div>
  );
}
