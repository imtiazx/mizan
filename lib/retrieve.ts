// A small but real search engine. Nothing here is scripted: change the question
// and the ranking is worked out again in the browser.

export interface Doc { id: string; title: string; text: string }

const STOP = new Set("a an and are as at be by do does for from how i in is it its of on or that the this to was what when which with you your my we must".split(" "));
export const words = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9.]+/g, " ").split(" ").map((w) => w.replace(/^\.+|\.+$/g, "")).filter((w) => w && !STOP.has(w));
/** Three-letter pieces, so "bolts" and "bolt" or a typo still look alike. */
const pieces = (s: string) => words(s).flatMap((w) => {
  const p = ` ${w} `;
  return Array.from({ length: Math.max(1, p.length - 2) }, (_, i) => p.slice(i, i + 3));
});

export interface Index {
  docs: Doc[];
  lengths: number[];
  average: number;
  counts: Map<string, number>[];
  holds: Map<string, number>;
  vectors: Float64Array[];
  vocab: Map<string, number>;
  idf: Float64Array;
  /** Where each document sits in the 3D picture. */
  spots: [number, number, number][];
}

const norm = (v: Float64Array) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l) as Float64Array;
};
const dot = (a: Float64Array, b: Float64Array) => a.reduce((s, x, i) => s + x * b[i], 0);

function embed(text: string, vocab: Map<string, number>, idf: Float64Array) {
  const v = new Float64Array(vocab.size);
  for (const p of pieces(text)) {
    const i = vocab.get(p);
    if (i !== undefined) v[i]++;
  }
  for (let i = 0; i < v.length; i++) if (v[i]) v[i] = (1 + Math.log(v[i])) * idf[i];
  return norm(v);
}

export function buildIndex(docs: Doc[]): Index {
  const full = docs.map((d) => `${d.title} ${d.title} ${d.text}`);
  const tokens = full.map(words);
  const counts = tokens.map((t) => t.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map<string, number>()));
  const holds = new Map<string, number>();
  for (const c of counts) for (const w of c.keys()) holds.set(w, (holds.get(w) ?? 0) + 1);

  const vocab = new Map<string, number>();
  const seen: number[] = [];
  for (const t of full) for (const p of new Set(pieces(t))) {
    if (!vocab.has(p)) { vocab.set(p, vocab.size); seen.push(0); }
    seen[vocab.get(p)!]++;
  }
  const idf = Float64Array.from(seen, (n) => Math.log((1 + docs.length) / (1 + n)) + 1);
  const vectors = full.map((t) => embed(t, vocab, idf));

  // Squash hundreds of dimensions into three, keeping as much spread as possible
  // (principal component analysis by power iteration).
  const m = new Float64Array(vocab.size);
  for (const v of vectors) v.forEach((x, i) => (m[i] += x / docs.length));
  const centered = vectors.map((v) => v.map((x, i) => x - m[i]) as Float64Array);
  const axes: Float64Array[] = [];
  for (let a = 0; a < 3; a++) {
    let axis = norm(Float64Array.from(m, (_, i) => Math.sin(i * 12.9898 + a * 78.233)));
    for (let it = 0; it < 60; it++) {
      const next = new Float64Array(vocab.size);
      for (const v of centered) {
        const s = dot(v, axis);
        for (let i = 0; i < next.length; i++) next[i] += v[i] * s;
      }
      for (const b of axes) {
        const s = dot(next, b);
        for (let i = 0; i < next.length; i++) next[i] -= b[i] * s;
      }
      axis = norm(next);
    }
    axes.push(axis);
  }
  const raw = centered.map((v) => axes.map((a) => dot(v, a)) as [number, number, number]);
  const size = Math.max(...raw.flat().map(Math.abs)) || 1;
  const spots = raw.map((p) => p.map((x) => x / size) as [number, number, number]);
  // Near-twins would sit on top of each other, so nudge them apart until all can be seen.
  for (let it = 0; it < 80; it++) for (let i = 0; i < spots.length; i++) for (let j = 0; j < i; j++) push(spots[i], spots[j], 0.44, 0.5);
  const lengths = tokens.map((t) => t.length);
  return { docs, counts, holds, vocab, idf, vectors, spots, lengths, average: lengths.reduce((a, b) => a + b, 0) / docs.length };
}

/** Moves a (and b, if share is below 1) until they are at least `gap` apart. */
function push(a: number[], b: number[], gap: number, share: number) {
  const d = a.map((x, k) => x - b[k]);
  const far = Math.hypot(...d);
  if (far >= gap) return;
  const step = (gap - far) / (far || 1);
  d.forEach((x, k) => {
    const m = (x || (k ? 0.01 : 0.02)) * step;
    a[k] += m * share;
    b[k] -= m * (1 - share);
  });
}

/** Where a question lands in the picture: pulled toward the documents it resembles most. */
export function place(ix: Index, question: string): [number, number, number] {
  const like = byMeaning(ix, question).map((x) => Math.max(0, x) ** 3);
  const all = like.reduce((a, b) => a + b, 0);
  const at = [0, 1, 2].map((k) => (all ? like.reduce((s, w, i) => s + w * ix.spots[i][k], 0) / all : 0)) as [number, number, number];
  for (let it = 0; it < 12; it++) for (const s of ix.spots) push(at, [...s], 0.36, 1);
  return at;
}

/** BM25: rare matching words count most, long documents get no free points. */
export function byWords(ix: Index, question: string, k1 = 1.5, b = 0.75): number[] {
  const q = [...new Set(words(question))];
  const N = ix.docs.length;
  return ix.docs.map((_, d) => q.reduce((s, w) => {
    const f = ix.counts[d].get(w) ?? 0;
    if (!f) return s;
    const n = ix.holds.get(w)!;
    return s + Math.log(1 + (N - n + 0.5) / (n + 0.5)) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * ix.lengths[d]) / ix.average)));
  }, 0));
}
/** Cosine similarity between the question and each document. */
export function byMeaning(ix: Index, question: string): number[] {
  const q = embed(question, ix.vocab, ix.idf);
  return ix.vectors.map((v) => dot(q, v));
}

export type Method = "words" | "shape" | "both";
export interface Hit { doc: number; score: number }
const order = (scores: number[]): Hit[] =>
  scores.map((score, doc) => ({ doc, score })).filter((h) => h.score > 0).sort((a, b) => b.score - a.score || a.doc - b.doc);

export function search(ix: Index, question: string, method: Method, keep: (d: Doc) => boolean = () => true): Hit[] {
  const ok = (h: Hit) => keep(ix.docs[h.doc]);
  const w = order(byWords(ix, question)).filter(ok);
  const m = order(byMeaning(ix, question)).filter(ok);
  if (method === "words") return w;
  if (method === "shape") return m;
  // Reciprocal rank fusion: a document high on both lists wins.
  const sum = new Map<number, number>();
  for (const list of [w, m]) list.forEach((h, i) => sum.set(h.doc, (sum.get(h.doc) ?? 0) + 1 / (60 + i + 1)));
  return [...sum].map(([doc, score]) => ({ doc, score })).sort((a, b) => b.score - a.score || a.doc - b.doc);
}
