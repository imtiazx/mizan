// The format of the book. A book has parts, chapters and pages. A page is a list of blocks.
// Content files use the short helper functions at the bottom, so that writing stays pleasant.

export type Part = "Understand" | "Plan" | "Build" | "Prove" | "Run";

export interface Option { t: string; why: string; right?: boolean }
/** One way of doing something, scored from 0 to 5 on each criterion. The scores are the author's judgment. */
export interface Path { name: string; what: string; scores: number[]; verdict: "pick" | "fair" | "no"; why: string }
export interface Item { t: string; body?: string; bin: string; why: string }

export type Block =
  | { k: "text"; t: string }
  | { k: "head"; t: string }
  | { k: "fig"; id: string; cap?: string }
  | { k: "map"; id: string; cap?: string }
  | { k: "table"; head: string[]; rows: string[][]; cap?: string }
  | { k: "terms"; list: [string, string][] }
  | { k: "cards"; list: { t: string; tag?: string; body: string; more?: [string, string][] }[] }
  | { k: "math"; t: string; f: string; why: string; parts: [string, string, string][]; eg: string; read: string }
  | { k: "prod"; t: string; body: string }
  | { k: "rules"; list: { frame: string; part: string; says: string; here: string }[] }
  | { k: "lab"; id: string; t: string; goal: string }
  | { k: "choice"; id: string; ask: string; by: string[]; paths: Path[]; note: string }
  | { k: "quiz"; id: string; ask: string; options: Option[] }
  | { k: "number"; id: string; ask: string; answer: number; tol: number; unit: string; hint: string; work: string }
  | { k: "sort"; id: string; ask: string; bins: string[]; items: Item[] }
  | { k: "order"; id: string; ask: string; items: string[]; why: string }
  | { k: "write"; id: string; ask: string; hint: string; model: string; checks: string[] };

export interface Page { t: string; b: Block[] }
export interface Chapter { n: number; part: Part; name: string; line: string; pages: Page[] }

export const T = (t: string): Block => ({ k: "text", t });
export const H = (t: string): Block => ({ k: "head", t });
export const F = (id: string, cap?: string): Block => ({ k: "fig", id, cap });
export const MAP = (id: string, cap?: string): Block => ({ k: "map", id, cap });
export const L = (id: string, t: string, goal: string): Block => ({ k: "lab", id, t, goal });
export const P = (t: string, body: string): Block => ({ k: "prod", t, body });
/** A question. Mark the right option with 1 as its third value. */
export const Q = (id: string, ask: string, options: [string, string, 1?][]): Block => ({ k: "quiz", id, ask, options: options.map(([t, why, r]) => ({ t, why, right: Boolean(r) })) });
export const N = (id: string, ask: string, answer: number, tol: number, unit: string, hint: string, work: string): Block => ({ k: "number", id, ask, answer, tol, unit, hint, work });
export const S = (id: string, ask: string, bins: string[], items: [string, string, string, string?][]): Block => ({ k: "sort", id, ask, bins, items: items.map(([t, bin, why, body]) => ({ t, bin, why, body })) });
export const O = (id: string, ask: string, items: string[], why: string): Block => ({ k: "order", id, ask, items, why });
export const W = (id: string, ask: string, hint: string, model: string, checks: string[]): Block => ({ k: "write", id, ask, hint, model, checks });
export const C = (id: string, ask: string, by: string[], paths: [string, string, number[], Path["verdict"], string][], note: string): Block => ({ k: "choice", id, ask, by, note, paths: paths.map(([name, what, scores, verdict, why]) => ({ name, what, scores, verdict, why })) });
export const M = (t: string, f: string, why: string, parts: [string, string, string][], eg: string, read: string): Block => ({ k: "math", t, f, why, parts, eg, read });
export const R = (...list: [string, string, string, string][]): Block => ({ k: "rules", list: list.map(([frame, part, says, here]) => ({ frame, part, says, here })) });
export const K = (...list: { t: string; tag?: string; body: string; more?: [string, string][] }[]): Block => ({ k: "cards", list });
export const TB = (head: string[], rows: string[][], cap?: string): Block => ({ k: "table", head, rows, cap });
export const G = (...list: [string, string][]): Block => ({ k: "terms", list });

// ---------------------------------------------------------------- progress

type Task = Extract<Block, { id: string }>;
const doing = new Set(["lab", "choice", "quiz", "number", "sort", "order", "write"]);
export const isTask = (b: Block): b is Task => doing.has(b.k);
/** Worth doing, not needed to follow the story. Extras don't count for the progress. */
export const isExtra = (b: Block) => b.k === "write" || b.k === "rules" || b.k === "prod";
export const tasksOf = (p: Page) => p.b.filter(isTask).filter((b) => !isExtra(b));
export const allTasks = (p: Page) => p.b.filter(isTask);
export const pageKey = (c: Chapter, i: number) => `${c.n}-${i + 1}`;

/** Every page counts once for reading it and once for each exercise on it. */
export function progress(chapters: Chapter[], read: string[], done: string[]) {
  let total = 0;
  let have = 0;
  for (const c of chapters) c.pages.forEach((p, i) => {
    const t = tasksOf(p);
    total += 1 + t.length;
    have += (read.includes(pageKey(c, i)) ? 1 : 0) + t.filter((x) => done.includes(x.id)).length;
  });
  return { total, have, share: total ? have / total : 0 };
}

// -------------------------------------------------------------------- time

const words = (x: unknown): number =>
  typeof x === "string" ? x.split(/\s+/).filter(Boolean).length : Array.isArray(x) ? x.reduce((a: number, y) => a + words(y), 0) : x && typeof x === "object" ? Object.entries(x).reduce((a, [k, y]) => a + (["k", "id", "f", "tag", "verdict", "bin"].includes(k) ? 0 : words(y)), 0) : 0;
/** Minutes of thinking and doing, on top of reading at 230 words a minute. My estimate, not a measurement. */
const effort: Record<string, number> = { lab: 3, choice: 0.8, quiz: 0.35, number: 1.2, sort: 0.8, order: 1, write: 3.5, fig: 1, map: 1.8, math: 0.5 };
export const minutes = (p: Page, extras = false) => p.b.filter((b) => extras || !isExtra(b)).reduce((a, b) => a + words(b) / 230 + (effort[b.k] ?? 0), 0);
export const chapterMinutes = (c: Chapter, extras = false) => c.pages.reduce((a, p) => a + minutes(p, extras), 0);
