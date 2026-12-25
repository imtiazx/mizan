"use client";

// How the reader likes the book: which panels are open and what is folded. And their notes.
// Saved in this browser, apart from the progress, so "Start over" doesn't touch it.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Kind = "figure" | "exercise" | "lab" | "formula" | "extra";
export const kindNames: Record<Kind, string> = { figure: "Figures", lab: "Labs", exercise: "Exercises", formula: "Formulas", extra: "Extras" };
export interface View {
  contents: boolean;
  notes: boolean;
  /** Kinds of boxes that start folded. */
  shut: Kind[];
  /** Single boxes, parts and sections that differ from their kind. */
  own: Record<string, boolean>;
  /** Width of the notebook in pixels. */
  wide: number;
}
const VIEW = "mizan:view";
const NOTES = "mizan:notes:automotive";
const start: View = { contents: true, notes: false, shut: [], own: {}, wide: 340 };

function load<T>(key: string, none: T): T {
  try { const x = localStorage.getItem(key); return x ? { ...none, ...JSON.parse(x) } : none; } catch { return none; }
}
const keep = (key: string, x: unknown) => { try { localStorage.setItem(key, JSON.stringify(x)); } catch {} };

export function useViewState() {
  const [view, setView] = useState(start);
  const [notes, setNotes] = useState<Record<string, string>>({});
  /** Contents or notebook, opened on top of the page on small screens. Never saved. */
  const [sheet, setSheet] = useState<"contents" | "notes" | null>(null);
  useEffect(() => { setView(load(VIEW, start)); setNotes(load(NOTES, {})); }, []);
  const set = useCallback((c: Partial<View> | ((v: View) => Partial<View>)) => setView((v) => { const now = { ...v, ...(typeof c === "function" ? c(v) : c) }; keep(VIEW, now); return now; }), []);
  const write = useCallback((page: string, text: string | ((was: string) => string)) => setNotes((n) => { const now = { ...n, [page]: typeof text === "function" ? text(n[page] ?? "") : text }; if (!now[page].trim()) delete now[page]; keep(NOTES, now); return now; }), []);
  return useMemo(() => ({ view, set, notes, write, sheet, setSheet }), [view, set, notes, write, sheet]);
}
export type ViewApi = ReturnType<typeof useViewState>;
export const ViewContext = createContext<ViewApi | null>(null);
export const useView = () => useContext(ViewContext)!;

/** Is this box folded? Its own setting wins over the setting for its kind. */
export function useFold(id: string, kind?: Kind): [boolean, () => void] {
  const { view, set } = useView();
  const key = `${kind ?? "section"}:${id}`;
  const shut = view.own[key] ?? (kind ? view.shut.includes(kind) : false);
  return [shut, () => set((v) => ({ own: { ...v.own, [key]: !shut } }))];
}
