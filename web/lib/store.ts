"use client";

// Tiny persisted stores built on useSyncExternalStore (no setState-in-effect, no hydration mismatch:
// the server snapshot is the empty default, the client snapshot is what's saved).
import { useSyncExternalStore } from "react";

type Area = "local" | "session";

function area(a: Area): Storage | null {
  try {
    return a === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null; // private mode / blocked storage: everything still works, just not saved
  }
}

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(a: Area, key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = area(a)?.getItem(key) ?? null;
  } catch {}
  const hit = cache.get(a + key);
  if (hit && hit.raw === raw) return hit.value as T; // stable reference = no re-render loop
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {}
  }
  cache.set(a + key, { raw, value });
  return value;
}

function write(a: Area, key: string, value: unknown) {
  try {
    if (value === undefined || value === null) area(a)?.removeItem(key);
    else area(a)?.setItem(key, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb(); // other tabs
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function useStored<T>(a: Area, key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(a, key, fallback),
    () => fallback,
  );
  return [value, (v: T | null) => write(a, key, v)] as const;
}

// ── App data ─────────────────────────────────────────────────────────────
export type DoneMap = Record<string, number>; // slug -> timestamp
export type QuizRun = {
  at: number;
  mode: string;
  course?: "developer" | "architect";
  perLevel?: Record<string, [number, number]>; // level -> [correct, asked]
  score: number;
  total: number;
  wrong: string[];
  perTopic: Record<string, [number, number]>; // slug -> [correct, asked]
};

const NO_DONE: DoneMap = {};
const NO_RUNS: QuizRun[] = [];

export const useDone = () => useStored<DoneMap>("local", "ccdv:done", NO_DONE);
export const useQuizRuns = () => useStored<QuizRun[]>("local", "ccdv:quiz", NO_RUNS);
export const useLastTopic = () => useStored<string>("local", "ccdv:last", "");
// API key: sessionStorage only. Gone when the tab closes. Never in localStorage, never in a cookie.
export const useApiKey = () => useStored<string>("session", "ccdv:key", "");
export const useSpend = () => useStored<number>("session", "ccdv:spend", 0);

export function addSpend(usd: number) {
  write("session", "ccdv:spend", read<number>("session", "ccdv:spend", 0) + usd);
}

export function clearAllLocal() {
  ["ccdv:done", "ccdv:quiz", "ccdv:last", "ccdv:theme", "ccdv:vibe"].forEach((k) => write("local", k, null));
}
