"use client";

/** Shown when something fails, without revealing technical details. */
export default function ErrorPage() {
  return (
    <div className="container-site flex flex-1 flex-col items-start justify-center gap-4 py-20">
      <h1 className="heading">Something went wrong</h1>
      <p className="text-muted">Please try again in a moment.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-12 rounded-full bg-green px-7 font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
