"use client";

/** Submit button that asks before doing something permanent. */
export function ConfirmButton({
  message,
  children,
}: {
  message: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-red-700 hover:underline"
    >
      {children}
    </button>
  );
}
