// Every formula Mizan shows on screen is computed here, and nowhere else.
// These are pure functions: numbers in, numbers out. tests/math.test.ts checks them.

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** 95% two-sided normal quantile. */
export const Z95 = 1.959964;

/** Wilson score interval: a believable range for a true rate, given k out of n. */
export function wilson(k: number, n: number, z = Z95): [number, number] {
  if (n === 0) return [0, 1];
  const p = k / n;
  const d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d;
  const half = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [clamp(mid - half), clamp(mid + half)];
}

/** Chance that n tests show a fault of rate p at least once. */
export const chanceToCatch = (p: number, n: number) => 1 - (1 - p) ** n;

/** Largest fault rate that could still hide behind n clean tests, at 95% confidence. */
export const couldHide = (n: number) => (n === 0 ? 1 : 1 - 0.05 ** (1 / n));

/** Combine slice results into one rate, weighted by how common each slice is in real life. */
export function stratified(parts: { share: number; k: number; n: number }[]) {
  const used = parts.filter((p) => p.n > 0);
  const total = used.reduce((a, p) => a + p.share, 0) || 1;
  const rate = used.reduce((a, p) => a + (p.share / total) * (p.k / p.n), 0);
  const variance = used.reduce((a, p) => {
    const q = p.k / p.n;
    return a + (p.share / total) ** 2 * ((q * (1 - q)) / p.n);
  }, 0);
  return { rate, se: Math.sqrt(variance), missing: parts.filter((p) => p.n === 0).length };
}

// ---------------------------------------------------------------- ranking

/** Share of the first k results that are relevant. */
export const precisionAt = (grades: number[], k: number) => (k ? grades.slice(0, k).filter((g) => g > 0).length / k : 0);
/** Share of everything relevant that made it into the first k. */
export const recallAt = (grades: number[], k: number, relevant: number) =>
  relevant ? grades.slice(0, k).filter((g) => g > 0).length / relevant : 0;
/** 1 divided by the position of the first relevant result. */
export function reciprocalRank(grades: number[]) {
  const i = grades.findIndex((g) => g > 0);
  return i < 0 ? 0 : 1 / (i + 1);
}
export const dcg = (grades: number[]) => grades.reduce((a, g, i) => a + (2 ** g - 1) / Math.log2(i + 2), 0);
/** Ranking quality: your order against the best possible order. */
export function ndcgAt(grades: number[], k: number, all: number[]) {
  const best = dcg([...all].sort((a, b) => b - a).slice(0, k));
  return best ? dcg(grades.slice(0, k)) / best : 0;
}

// --------------------------------------------------------------- agreement

/** Counts of (row label, column label). */
export function confusion(pairs: [number, number][], size: number): number[][] {
  const m = Array.from({ length: size }, () => Array<number>(size).fill(0));
  for (const [a, b] of pairs) m[a][b]++;
  return m;
}
/** Cohen's kappa: agreement beyond what luck alone would give. */
export function kappa(m: number[][]) {
  const n = m.flat().reduce((a, b) => a + b, 0);
  if (!n) return { agree: 0, luck: 0, kappa: 0 };
  const agree = m.reduce((a, row, i) => a + row[i], 0) / n;
  const luck = m.reduce((a, row, i) => a + (row.reduce((x, y) => x + y, 0) / n) * (m.reduce((x, r) => x + r[i], 0) / n), 0);
  return { agree, luck, kappa: luck === 1 ? 1 : (agree - luck) / (1 - luck) };
}

// ---------------------------------------------------------- classification

export interface Tally { tp: number; fp: number; fn: number; tn: number }
export function tally(rows: { truth: boolean; score: number }[], cut: number): Tally {
  const t = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const r of rows) t[r.score >= cut ? (r.truth ? "tp" : "fp") : r.truth ? "fn" : "tn"]++;
  return t;
}
export const recall = (t: Tally) => (t.tp + t.fn ? t.tp / (t.tp + t.fn) : 0);
export const precision = (t: Tally) => (t.tp + t.fp ? t.tp / (t.tp + t.fp) : 0);
export const flagged = (t: Tally) => (t.tp + t.fp) / Math.max(1, t.tp + t.fp + t.fn + t.tn);
export const f1 = (p: number, r: number) => (p + r ? (2 * p * r) / (p + r) : 0);

// ------------------------------------------------------------- calibration

export interface Bin { from: number; to: number; n: number; said: number; was: number }
/** Group answers by how sure the system said it was, then look at how often it was right. */
export function bins(rows: { conf: number; right: boolean }[], count: number, from = 0): Bin[] {
  const w = (1 - from) / count;
  return Array.from({ length: count }, (_, i) => {
    const lo = from + i * w;
    const hi = lo + w;
    const inside = rows.filter((r) => r.conf >= lo && (r.conf < hi || (i === count - 1 && r.conf <= hi + 1e-9)));
    return { from: lo, to: hi, n: inside.length, said: mean(inside.map((r) => r.conf)), was: mean(inside.map((r) => (r.right ? 1 : 0))) };
  });
}
/** Expected calibration error: the average gap between "said" and "was". */
export function ece(bs: Bin[]) {
  const n = bs.reduce((a, b) => a + b.n, 0);
  return n ? bs.reduce((a, b) => a + (b.n / n) * Math.abs(b.said - b.was), 0) : 0;
}
/** Brier score: mean squared distance between confidence and what happened. 0 is perfect. */
export const brier = (rows: { conf: number; right: boolean }[]) => mean(rows.map((r) => (r.conf - (r.right ? 1 : 0)) ** 2));

// ------------------------------------------------------------------ agents

export function choose(n: number, k: number) {
  if (k < 0 || k > n) return 0;
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return out;
}
/** Chance that at least one of k attempts works, from c successes in n trials. */
export const passAt = (c: number, n: number, k: number) => 1 - choose(n - c, k) / choose(n, k);
/** Chance that all k attempts work. This is what a customer experiences. */
export const passAll = (c: number, n: number, k: number) => choose(c, k) / choose(n, k);

// -------------------------------------------------------------- comparison

/** Exact McNemar test on paired results. Only the pairs that changed carry information. */
export function mcnemar(fixed: number, broke: number) {
  const n = fixed + broke;
  if (!n) return 1;
  const tail = Math.min(fixed, broke);
  let p = 0;
  for (let i = 0; i <= tail; i++) p += choose(n, i) * 0.5 ** n;
  return Math.min(1, 2 * p);
}

// -------------------------------------------------------------- monitoring

/** Three-sigma upper limit of a p-chart. */
export const alarmLine = (p0: number, n: number) => p0 + 3 * Math.sqrt((p0 * (1 - p0)) / Math.max(1, n));
