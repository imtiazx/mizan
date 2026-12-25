"use client";

// The reader's place, answers and decisions. Saved in this browser (localStorage),
// so that a three-hour book can be read over several evenings. Nothing is sent anywhere.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { echo } from "@/content/book/echo";
import { likeTraffic, type Attack } from "@/lib/simulate";
import type { Release } from "@/lib/types";

export interface Saved {
  /** Pages read to the end, such as "4-2". */
  read: string[];
  /** Exercises and labs completed, by id. */
  done: string[];
  /** Answers by exercise id. Each kind of block stores what it needs. */
  ans: Record<string, unknown>;
  /** Questions answered right at the first try. */
  first: Record<string, boolean>;
  at: string;
  // Decisions that carry through the book.
  alloc: Record<string, number>;
  design: string[];
  attacks: Attack[];
  monitor: string | null;
  release: Release | null;
}
const KEY = "mizan:book:automotive";
export const fresh = (): Saved => ({ read: [], done: [], ans: {}, first: {}, at: "", alloc: likeTraffic(echo), design: [], attacks: [], monitor: null, release: null });

export function useSaved() {
  const [s, setS] = useState<Saved>(fresh);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const was = localStorage.getItem(KEY);
      if (was) setS({ ...fresh(), ...JSON.parse(was) });
    } catch {}
    setReady(true);
  }, []);
  const set = useCallback((change: Partial<Saved> | ((x: Saved) => Partial<Saved>)) => {
    setS((was) => {
      const now = { ...was, ...(typeof change === "function" ? change(was) : change) };
      try {
        localStorage.setItem(KEY, JSON.stringify(now));
      } catch {}
      return now;
    });
  }, []);
  return useMemo(() => ({
    s, ready, set,
    answer: (id: string, value: unknown) => set((x) => ({ ans: { ...x.ans, [id]: value } })),
    finish: (id: string, right?: boolean) => set((x) => (x.done.includes(id) ? {} : { done: [...x.done, id], ...(right === undefined ? {} : { first: { ...x.first, [id]: right } }) })),
  }), [s, ready, set]);
}
export type BookApi = ReturnType<typeof useSaved>;
export const BookContext = createContext<BookApi | null>(null);
export const useBook = () => useContext(BookContext)!;
/** One answer from the book, with its type. */
export function useAnswer<T>(id: string): [T | undefined, (v: T) => void] {
  const b = useBook();
  return [b.s.ans[id] as T | undefined, (v) => b.answer(id, v)];
}
