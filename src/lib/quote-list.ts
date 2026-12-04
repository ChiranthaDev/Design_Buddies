"use client";

import { useSyncExternalStore } from "react";

/** Designs the visitor has saved, kept in their own browser. */
const KEY = "db-quote-list";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY;

// useSyncExternalStore needs the same array back until the data changes.
function getSnapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cachedList; // storage blocked: keep the in-memory list
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      cachedList = Array.isArray(value)
        ? [...new Set(value.filter((v): v is string => typeof v === "string"))]
        : EMPTY;
    } catch {
      cachedList = EMPTY;
    }
  }
  return cachedList;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function save(next: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cachedList = next;
  }
  listeners.forEach((listener) => listener());
}

export function toggleSaved(slug: string) {
  const list = getSnapshot();
  save(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
}

export function clearSaved() {
  save([]);
}

export function useQuoteList() {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}
