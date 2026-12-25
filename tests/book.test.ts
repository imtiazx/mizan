import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { claims, incident, missing, runs, story } from "../content/book/bench.ts";
import { echo } from "../content/book/echo.ts";
import { chapters, parts } from "../content/book/index.ts";
import { maps } from "../content/book/maps.ts";
import { sources } from "../content/book/sources.ts";
import { corpus, questions } from "../content/corpus.ts";
import { metrics } from "../content/metrics.ts";
import { allTasks, chapterMinutes, progress, tasksOf, type Block } from "../lib/book.ts";
import { answered, chunks, claims900, fleet, groupBy, judged, manual, perCase, sureness, trials, TRIALS, tuners, veldt, wasted, yearly } from "../lib/labs.ts";
import { alarmLine, bins, chanceToCatch, confusion, couldHide, dcg, ece, kappa, mcnemar, mean, ndcgAt, passAll, passAt, recall, recallAt, tally } from "../lib/math.ts";
import { buildIndex, search } from "../lib/retrieve.ts";
import { aftermath, cost, evaluate, friction, likeTraffic, sweep, TEST_BUDGET } from "../lib/simulate.ts";
import { advise, ATTACK_LIMIT } from "../lib/verdict.ts";

const pages = chapters.flatMap((c) => c.pages.map((p, i) => ({ c, p, key: `${c.n}-${i + 1}` })));
const blocks = pages.flatMap((x) => x.p.b.map((b) => ({ ...x, b })));
const near = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) <= tol, `${a} is not near ${b}`);
const number = (id: string) => (blocks.find((x) => x.b.k === "number" && x.b.id === id)!.b as Extract<Block, { k: "number" }>).answer;

// ------------------------------------------------------------------- structure

test("the book is complete and in order", () => {
  assert.deepEqual(chapters.map((c) => c.n), chapters.map((_, i) => i + 1));
  const order = parts.map((p) => p.id);
  chapters.forEach((c, i) => i && assert.ok(order.indexOf(c.part) >= order.indexOf(chapters[i - 1].part)));
  const ids = pages.flatMap((x) => allTasks(x.p).map((t) => t.id));
  assert.equal(new Set(ids).size, ids.length, "every exercise has its own id");
  for (const { p, key } of pages) for (const t of allTasks(p)) assert.ok(t.id.replace(/(-\w+|[a-z])$/, "") === key.replace("-", "."), `${t.id} is on page ${key}`);
});
test("chapter 1 asks nothing", () => assert.equal(chapters[0].pages.flatMap(tasksOf).length, 0));
test("every question has one right answer and a reason for each option", () => {
  for (const { b } of blocks) {
    if (b.k === "quiz") { assert.equal(b.options.filter((o) => o.right).length, 1, b.id); assert.ok(b.options.every((o) => o.why.length > 5), b.id); }
    if (b.k === "sort") { for (const x of b.items) assert.ok(b.bins.includes(x.bin), `${b.id}: ${x.bin}`); assert.equal(new Set(b.items.map((x) => x.t)).size, b.items.length); }
    if (b.k === "choice") { assert.equal(b.paths.filter((p) => p.verdict === "pick").length, 1, b.id); for (const p of b.paths) assert.equal(p.scores.length, b.by.length, b.id); }
    if (b.k === "math") assert.ok(b.parts.length >= 2 && b.why && b.read, b.t);
  }
});
test("diagrams and sources exist", () => {
  const text = JSON.stringify(chapters);
  for (const [, k] of text.matchAll(/\[([a-z]+)\]/g)) assert.ok(sources[k], `source ${k}`);
  for (const k of Object.keys(sources)) assert.ok(text.includes(`[${k}]`), `${k} is never used`);
  for (const { b } of blocks) if (b.k === "map") assert.ok(maps[b.id], b.id);
  for (const [k, m] of Object.entries(maps)) for (const [a, z] of m.edges) assert.ok(m.nodes.some((n) => n.id === a) && m.nodes.some((n) => n.id === z), `${k}: ${a} to ${z}`);
  for (const m of metrics) if (m.seen) assert.ok(pages.some((x) => x.key === m.seen), `${m.id} points to ${m.seen}`);
});
test("progress goes from nothing to everything", () => {
  assert.equal(progress(chapters, [], []).share, 0);
  assert.equal(progress(chapters, pages.map((x) => x.key), pages.flatMap((x) => tasksOf(x.p).map((t) => t.id))).share, 1);
  const hours = chapters.reduce((a, c) => a + chapterMinutes(c), 0) / 60;
  assert.ok(hours > 3 && hours < 5, `${hours}`);
});
test("no two files differ only by upper and lower case", () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  for (const d of ["components", "content", "lib"]) { const f = walk(d).map((x) => x.toLowerCase()); assert.equal(new Set(f).size, f.length); }
});

// ------------------------------------------------- numbers that the text states

test("the exercises have the right answers", () => {
  near(number("2.3"), (veldt.returned * 0.11 * perCase) / 1e6, 0.01);
  assert.ok(chanceToCatch(0.05, 59) > 0.95 && chanceToCatch(0.05, 58) < 0.95); assert.equal(number("3.4"), 59);
  near(number("4.2b"), 0.2 * 2.5 * 288000, 1);
  near(number("5.3"), (285 / 342) * 100, 0.1);
  near(number("8.1"), 140 / 930, 0.005);
  near(number("9.5"), 0.9 ** 5 * 100, 0.1);
  near(number("11.2"), 196 * Math.sqrt((0.12 * 0.88) / 25), 0.1);
  near(number("12.4"), (1 - 0.98 ** 50) * 100, 0.1);
  near(number("13.4"), (1 - 0.99 ** 3) * 720, 0.1);
  near(number("15.1"), alarmLine(0.02, 400) * 100, 0.05);
});
test("examples in the formulas add up", () => {
  near(couldHide(20), 0.14, 0.005);
  near(dcg([0, 2, 1]), 2.39, 0.01); near(ndcgAt([0, 2, 1], 3, [2, 1, 0]), 0.66, 0.005);
  near(mcnemar(14, 3), 0.013, 0.0005); near(mcnemar(6, 4), 0.75, 0.01);
  near(passAll(6, 8, 2), 0.54, 0.005); near(passAt(6, 8, 2), 0.96, 0.005);
  near(alarmLine(0.02, 100), 0.062, 0.001);
  assert.equal(wasted, 14260); assert.equal(yearly, 11265400);
});
test("simulated results match the text", () => {
  const k = (s: boolean) => kappa(confusion(judged().map((x) => [x.person, s ? x.strict : x.judge]), 3));
  near(k(false).kappa, 0.41, 0.01); near(k(false).agree, 0.85, 0.01); near(k(true).kappa, 0.7, 0.01);
  const rows = claims900();
  const r = (g: number, key: "score" | "asked") => recall(tally(rows.filter((x) => x.region === g).map((x) => ({ truth: x.truth, score: x[key] })), 0.55));
  near(r(0, "score"), 0.93, 0.005); near(r(1, "score"), 0.52, 0.005); near(r(1, "asked"), 0.86, 0.005);
  const e = (c: number) => ece(bins(sureness().filter((x) => x.climate === c), 5, 0.5));
  near(e(2), 0.24, 0.01); near(e(0), 0.04, 0.006);
  const wins = trials().map((x) => x.wins.filter(Boolean).length);
  near(mean(wins.map((c) => passAll(c, TRIALS, 1))), 0.73, 0.01);
  const g = (v: string, n: string) => groupBy(fleet(), v).find((x) => x.name === n)!;
  assert.deepEqual([g("week", "12 to 15").back, g("week", "12 to 15").cars], [48, 61]);
  assert.deepEqual([g("weather", "Below 5 degrees").back, g("weather", "Below 5 degrees").cars], [50, 103]);
});

// ------------------------------------------------------------- labs can be won

test("every tuner starts unsolved and can be solved", () => {
  const wins: Record<string, Record<string, number>> = {
    business: { use: 55, cut: 25, run: 1, build: 1.8 }, prompt: { role: 0, fields: 1, shots: 1, blank: 1, quote: 1, cause: 0 }, models: { listen: 1, find: 1, sort: 0, act: 2, look: 1 },
    harness: { steps: 14, retry: 1, order: 1, loop: 1, volt: 1, check: 1 }, canary: { share: 7, days: 11, look: 90 }, speed: { rerank: 1, check: 1, cache: 1, stream: 1, small: 1, side: 1 },
  };
  for (const [k, t] of Object.entries(tuners)) {
    const ok = (v: Record<string, number>) => t.run(v).gauges.every((x) => x.ok !== false);
    assert.ok(!ok(Object.fromEntries(t.dials.map((d) => [d.id, d.at]))), `${k} starts solved`);
    assert.ok(ok(wins[k]), `${k} can't be solved`);
  }
});
test("chunking, search and the line can be solved", () => {
  const c = chunks(260, 60, "lines");
  assert.ok(answered(c).every(Boolean) && c.every((x) => x.to === manual.length || manual[x.to - 1] === "\n") && mean(c.map((x) => x.to - x.from)) <= 230.5);
  const ix = buildIndex(corpus);
  const old = (d: { id: string }) => !corpus.find((p) => p.id === d.id)!.replacedBy;
  for (const m of ["words", "shape", "both"] as const) assert.ok(corpus[search(ix, questions[0].text, m)[0].doc].replacedBy, m);
  const best = mean(questions.map((q) => recallAt(search(ix, q.rewrite, "both", old).map((h) => q.grades[corpus[h.doc].id] ?? 0), 4, Object.keys(q.grades).length)));
  assert.ok(best >= 0.8, `${best}`);
  const rows = claims900();
  const solved = Array.from({ length: 71 }, (_, i) => 0.2 + i / 100).filter((cut) => { const t = [0, 1].map((g) => tally(rows.filter((x) => x.region === g).map((x) => ({ truth: x.truth, score: x.asked })), cut)); return (t[0].fn + t[1].fn) * 790 + (t[0].fp + t[1].fp) * 140 <= 20000 && Math.abs(recall(t[0]) - recall(t[1])) <= 0.05; });
  assert.ok(solved.length > 0, "the line");
});
test("the whole project can be delivered, and not by accident", () => {
  const even = Object.fromEntries(echo.slices.map((s) => [s.id, TEST_BUDGET / 5]));
  const good = ["ask", "fresh", "ground", "lock", "scope", "human"];
  assert.ok(cost(echo, good) <= echo.budget && friction(echo, good) <= 0.2);
  assert.ok(evaluate(echo, good, even).slices.every((s) => s.state === "clear"));
  assert.ok(!evaluate(echo, good, likeTraffic(echo)).slices.every((s) => s.state === "clear"));
  assert.ok(Math.max(...sweep(echo, good).map((x) => x.wins)) / 40 <= ATTACK_LIMIT);
  const facts = { done: [], design: good, attacks: sweep(echo, good).slice(0, 5).map((x) => x.a), monitor: null };
  assert.equal(advise(facts, evaluate(echo, good, even)).release, "ship");
  assert.equal(advise({ ...facts, attacks: [] }, evaluate(echo, good, even)).release, "pilot");
  assert.equal(advise({ ...facts, design: ["bigger"] }, evaluate(echo, ["bigger"], even)).release, "hold");
  assert.equal(aftermath(echo, good, ["all"]).caught, null);
  assert.ok(aftermath(echo, good, ["slice"]).caught! < 45);
});
test("hand-made labs are consistent", () => {
  assert.equal(claims.filter((c) => c.truth === 0).length, 5);
  assert.ok(claims.every((c) => c.from === undefined || c.from < story.length) && !claims.some((c) => c.from === missing.line));
  assert.ok(runs.filter((r) => r.slip < 0).length === 1 && runs.every((r) => r.steps.length === 5));
  assert.ok(incident.every((x) => x.options.filter((o) => o.good).length === 1));
  assert.equal(incident.reduce((a, x) => a + x.options.find((o) => o.good)!.min, 0), 59);
});
test("the downloads match what the pages compute", async () => {
  const { files } = await import("../scripts/files.ts");
  const { readFileSync } = await import("node:fs");
  for (const [name, text] of Object.entries(files())) assert.equal(readFileSync(`public/data/${name}`, "utf8").replace(/\r\n/g, "\n"), text, `${name} is out of date, run npm run data`);
});
