"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveDetails, saveItem, type SaveResult } from "@/app/admin/actions";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui/button";
import type { CollectionName, Field } from "@/lib/schema";

const control =
  "min-h-12 w-full rounded-card border border-line bg-white px-4 text-base font-normal text-ink aria-invalid:border-red-700";
const tool =
  "flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-semibold hover:border-green disabled:opacity-30";

/**
 * Phone photos are often 5–10 MB, more than the live server accepts (4.5 MB).
 * Big photos are scaled to 2400 px here first; the server then makes the final copy.
 */
async function shrink(file: File): Promise<Blob> {
  const target = 4 * 1024 * 1024;
  if (file.size < 2 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file); // also turns sideways phone photos upright
    let best: Blob = file;
    // Gentle first; smaller and lighter only if the photo is still too big.
    for (const [longest, quality] of [[2400, 0.9], [2400, 0.8], [2000, 0.75], [1600, 0.7]]) {
      const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const smaller = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, "image/jpeg", quality),
      );
      if (smaller && smaller.size < best.size) best = smaller;
      if (best.size < target) break;
    }
    bitmap.close();
    return best;
  } catch {
    return file; // the server explains what is wrong with it
  }
}

async function upload(file: File): Promise<{ src?: string; error?: string }> {
  try {
    const body = await shrink(file);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    if (response.status === 413)
      return { error: "The photo is too large (over 4.5 MB). Try a smaller one." };
    return await response.json();
  } catch {
    return { error: "The photo could not be uploaded. Please try again." };
  }
}

function Photos({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string[];
  onChange: (update: (list: string[]) => string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const many = field.type === "images";

  async function add(files: File[]) {
    setBusy(true);
    setError("");
    for (const file of files) {
      const result = await upload(file);
      if (result.src) {
        const src = result.src;
        onChange((list) => (many ? [...list, src] : [src]));
      } else setError(`${file.name}: ${result.error}`);
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-3">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((src, i) => (
            <li key={src} className="flex flex-col gap-2">
              <Photo src={src} alt={`Photo ${i + 1}`} sizes="220px" className="aspect-[4/3]" />
              <div className="flex gap-2">
                {many && (
                  <button
                    type="button"
                    disabled={i === 0}
                    aria-label={`Move photo ${i + 1} earlier`}
                    className={tool}
                    onClick={() =>
                      onChange((list) => {
                        const next = [...list];
                        [next[i - 1], next[i]] = [next[i], next[i - 1]];
                        return next;
                      })
                    }
                  >
                    ←
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  className={`${tool} text-red-700`}
                  onClick={() => onChange((list) => list.filter((s) => s !== src))}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label className={`${tool} cursor-pointer self-start px-5 focus-within:outline-2 focus-within:outline-bronze`}>
        {busy ? "Uploading…" : many ? "Add photos" : value.length > 0 ? "Replace photo" : "Add photo"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={many}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void add(files);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function Editor({
  collection,
  id,
  fields,
  initial,
}: {
  /** null edits the company details. */
  collection: CollectionName | null;
  /** null adds a new item. */
  id: string | null;
  fields: Field[];
  initial: Record<string, unknown>;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, startTransition] = useTransition();

  const set = (key: string, v: unknown) => {
    setValue((old) => ({ ...old, [key]: v }));
    setResult((old) => (old?.ok ? null : old));
  };

  function save() {
    startTransition(async () => {
      try {
        const saved = collection ? await saveItem(collection, id, value) : await saveDetails(value);
        setResult(saved);
        if (saved.ok && collection && id === null) router.push(`/admin/${collection}/${saved.id}`);
      } catch {
        setResult({
          ok: false,
          message: "Could not save. Check your connection, or log in again.",
          errors: {},
        });
      }
    });
  }

  const input = (f: Field) => {
    const error = result?.errors[f.key];
    const common = { id: f.key, "aria-invalid": !!error, className: control };
    const text = value[f.key] === null || value[f.key] === undefined ? "" : String(value[f.key]);
    switch (f.type) {
      case "textarea":
        return (
          <textarea {...common} rows={4} value={text} onChange={(e) => set(f.key, e.target.value)} className={`${control} py-3`} />
        );
      case "list":
        return (
          <textarea
            {...common}
            rows={7}
            value={((value[f.key] as string[] | undefined) ?? []).join("\n")}
            onChange={(e) => set(f.key, e.target.value.split("\n"))}
            className={`${control} py-3`}
          />
        );
      case "select":
        return (
          <select {...common} value={text} onChange={(e) => set(f.key, e.target.value)}>
            <option value="">{f.required ? "Choose…" : "None"}</option>
            {f.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <input
            {...common}
            type={f.type === "url" ? "url" : "text"}
            inputMode={f.type === "number" ? "numeric" : undefined}
            value={text}
            onChange={(e) => set(f.key, e.target.value)}
          />
        );
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 sm:p-7"
    >
      {fields.map((f) => {
        const error = result?.errors[f.key];
        const photos = f.type === "image" || f.type === "images";
        const label = (
          <>
            {f.label}
            {f.required && <span aria-hidden="true"> *</span>}
          </>
        );
        return (
          <div key={f.key} className="flex flex-col gap-2">
            {f.group && <h2 className="mt-3 border-t border-line pt-5 text-lg font-bold">{f.group}</h2>}
            {photos ? (
              <p className="text-sm font-semibold">{label}</p>
            ) : (
              <label htmlFor={f.key} className="text-sm font-semibold">
                {label}
              </label>
            )}
            {photos ? (
              <Photos
                field={f}
                value={
                  f.type === "images"
                    ? ((value[f.key] as string[] | undefined) ?? [])
                    : value[f.key]
                      ? [String(value[f.key])]
                      : []
                }
                onChange={(update) => {
                  setResult((old) => (old?.ok ? null : old));
                  setValue((old) => {
                    if (f.type === "images")
                      return { ...old, [f.key]: update((old[f.key] as string[] | undefined) ?? []) };
                    return { ...old, [f.key]: update(old[f.key] ? [String(old[f.key])] : [])[0] ?? "" };
                  });
                }}
              />
            ) : (
              input(f)
            )}
            {f.hint && <p className="text-sm text-muted">{f.hint}</p>}
            {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
          </div>
        );
      })}
      <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-wrap items-center gap-4 rounded-b-card border-t border-line bg-white p-4 sm:-mx-7 sm:-mb-7 sm:px-7">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <p role="status" className={`text-sm font-semibold ${result?.ok ? "text-green" : "text-red-700"}`}>
          {result?.message}
        </p>
      </div>
    </form>
  );
}
