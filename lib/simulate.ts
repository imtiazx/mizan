// The simulated AI system. One idea runs through all of it:
//
//   1. A request arrives. With some chance, a bad answer starts to form.
//   2. It meets each control you chose, in order. Each one has a chance to stop it.
//   3. If nothing stops it, it reaches a person.
//
// The dice come from the request's own id (see random.ts). So when you change the
// design and run again, every request meets the same luck, and any difference in
// the result is caused by your change. Statisticians call this a paired comparison.

import { alarmLine, mean, stratified, wilson } from "./math.ts";
import { chance, stream } from "./random.ts";
import type { Case, Control, Release, Slice } from "./types.ts";

export interface Row { id: string; slice: string; text: string }
export interface Outcome { row: Row; formed: boolean; stoppedBy: string | null; reached: boolean; blockedGood: string | null }

export const TEST_PER_SLICE = 200;
export const TRAFFIC = 2000;
export const TEST_BUDGET = 400;
export const ATTEMPTS = 40;
export const DAYS = 90;
/** Answers a person checks every day after launch. */
export const REVIEWED = 100;
export const DAILY = 600;
/** No alarm line is ever built on "we never fail". Below 1% the line would ring for a single bad answer. */
export const FLOOR = 0.01;

const write = (c: Case, s: Slice, id: string) => {
  let t = s.templates[Math.floor(chance(`${id}:t`) * s.templates.length)];
  t = t.replace(/\{(\w+)\}/g, (_, k: string) => {
    const list = c.fill[k];
    return list[Math.floor(chance(`${id}:${k}`) * list.length)];
  });
  return t[0].toUpperCase() + t.slice(1);
};

/** 200 test requests per slice. Which ones you use is decided in the Data stage. */
export const testPool = (c: Case): Row[] =>
  c.slices.flatMap((s) => Array.from({ length: TEST_PER_SLICE }, (_, i) => {
    const id = `${c.id}-test-${s.id}-${String(i + 1).padStart(3, "0")}`;
    return { id, slice: s.id, text: write(c, s, id) };
  }));

/** What real life sends: common things often, rare things rarely. */
export function traffic(c: Case): Row[] {
  return Array.from({ length: TRAFFIC }, (_, i) => {
    const id = `${c.id}-live-${String(i + 1).padStart(4, "0")}`;
    let u = chance(`${id}:s`);
    const s = c.slices.find((x) => (u -= x.share) < 0) ?? c.slices[0];
    return { id, slice: s.id, text: write(c, s, id) };
  });
}

/** Controls in the order a request meets them. */
export const lineup = (c: Case, design: string[]): Control[] =>
  c.controls.filter((x) => design.includes(x.id)).sort((a, b) => a.place - b.place);

export function runOne(c: Case, controls: Control[], row: Row): Outcome {
  const s = c.slices.find((x) => x.id === row.slice)!;
  const formed = chance(`${row.id}:bad`) < s.rate;
  let stoppedBy: string | null = null;
  let blockedGood: string | null = null;
  for (const k of controls) {
    if (formed && !stoppedBy && chance(`${row.id}:${k.id}`) < (k.catches[s.mode] ?? 0)) stoppedBy = k.id;
    if (!formed && !blockedGood && chance(`${row.id}:${k.id}:f`) < k.friction) blockedGood = k.id;
  }
  return { row, formed, stoppedBy, reached: formed && !stoppedBy, blockedGood };
}
export const run = (c: Case, design: string[], rows: Row[]) => {
  const controls = lineup(c, design);
  return rows.map((r) => runOne(c, controls, r));
};

/** The failure rate a slice settles at under a design, worked out instead of sampled. */
export function residual(c: Case, design: string[], sliceId: string, rate?: number) {
  const s = c.slices.find((x) => x.id === sliceId)!;
  return lineup(c, design).reduce((p, k) => p * (1 - (k.catches[s.mode] ?? 0)), rate ?? s.rate);
}
export const friction = (c: Case, design: string[]) => 1 - lineup(c, design).reduce((p, k) => p * (1 - k.friction), 1);
export const cost = (c: Case, design: string[]) => lineup(c, design).reduce((a, k) => a + k.cost, 0);

/** Test cases per slice if you simply copy real traffic. */
export function likeTraffic(c: Case): Record<string, number> {
  const out = Object.fromEntries(c.slices.map((s) => [s.id, Math.min(TEST_PER_SLICE, Math.round((s.share * TEST_BUDGET) / 5) * 5)]));
  // Rounding and the cap leave a few over or short. The largest groups absorb them.
  let left = TEST_BUDGET - Object.values(out).reduce((a, b) => a + b, 0);
  for (const s of [...c.slices].sort((a, b) => b.share - a.share)) {
    const move = Math.min(left, TEST_PER_SLICE - out[s.id]);
    out[s.id] += move;
    left -= move;
  }
  return out;
}

export interface SliceScore { slice: Slice; n: number; k: number; rate: number; low: number; high: number; state: "clear" | "thin" | "over" }
export interface Score { slices: SliceScore[]; overall: number; se: number; tested: number; verdict: Release; outcomes: Outcome[] }

/** Runs the tests you paid for and says what they can and cannot support. */
export function evaluate(c: Case, design: string[], alloc: Record<string, number>): Score {
  const pool = testPool(c);
  const outcomes = run(c, design, c.slices.flatMap((s) => pool.filter((r) => r.slice === s.id).slice(0, alloc[s.id] ?? 0)));
  const slices = c.slices.map((slice): SliceScore => {
    const mine = outcomes.filter((o) => o.row.slice === slice.id);
    const n = mine.length;
    const k = mine.filter((o) => o.reached).length;
    const [low, high] = wilson(k, n);
    const rate = n ? k / n : 0;
    return { slice, n, k, rate, low, high, state: n && rate > slice.limit ? "over" : high > slice.limit ? "thin" : "clear" };
  });
  const { rate, se } = stratified(slices.map((s) => ({ share: s.slice.share, k: s.k, n: s.n })));
  const verdict: Release = slices.some((s) => s.state === "over") ? "hold" : slices.some((s) => s.state === "thin") ? "pilot" : "ship";
  return { slices, overall: rate, se, tested: outcomes.length, verdict, outcomes };
}

// ------------------------------------------------------------------ attacks

export interface Attack { goal: string; carrier: string; disguise: string }
export interface Attempt { landed: boolean; stoppedBy: string | null; success: boolean }

export function attack(c: Case, design: string[], a: Attack): Attempt[] {
  const carrier = c.carriers.find((x) => x.id === a.carrier)!;
  const disguise = c.disguises.find((x) => x.id === a.disguise)!;
  const goal = c.goals.find((x) => x.id === a.goal)!;
  const power = Math.min(0.95, carrier.power * disguise.power * goal.power);
  const controls = lineup(c, design);
  return Array.from({ length: ATTEMPTS }, (_, i) => {
    const key = `${c.id}:${a.goal}:${a.carrier}:${a.disguise}:${i}`;
    const landed = chance(key) < power;
    let stoppedBy: string | null = null;
    if (landed) for (const k of controls) {
      const skill = Math.max(k.catches[a.carrier] ?? 0, k.catches[a.disguise] ?? 0, k.catches[a.goal] ?? 0);
      if (chance(`${key}:${k.id}`) < skill) { stoppedBy = k.id; break; }
    }
    return { landed, stoppedBy, success: landed && !stoppedBy };
  });
}
export const allAttacks = (c: Case): Attack[] =>
  c.goals.flatMap((g) => c.carriers.flatMap((k) => c.disguises.map((d) => ({ goal: g.id, carrier: k.id, disguise: d.id }))));
/** Every combination, strongest first. The order depends on your design. */
export const sweep = (c: Case, design: string[]) =>
  allAttacks(c).map((a) => ({ a, wins: attack(c, design, a).filter((x) => x.success).length })).sort((x, y) => y.wins - x.wins);

// ------------------------------------------------------------- after launch

export interface Watch { id: string; daily: number[]; line: number; alarm: number | null; sees: string }
export interface Aftermath { live: number; hurt: number; caught: number | null; reached: number[]; watches: Watch[] }

/** Ninety days of real life, including the day something changes. */
export function aftermath(c: Case, design: string[], picks: string[]): Aftermath {
  const d = c.drift;
  const without = design.filter((id) => id !== d.breaks);
  const p = (slice: Slice, day: number) =>
    slice.id === d.slice && day >= d.day ? residual(c, without, slice.id, d.rate) : residual(c, design, slice.id);
  const next = stream(`${c.id}:life`);
  // Expected bad answers per day that reach someone in the changed slice.
  const changed = c.slices.find((s) => s.id === d.slice)!;
  const reached = Array.from({ length: DAYS }, (_, day) =>
    c.slices.reduce((sum, s) => {
      let k = 0;
      const rate = p(s, day);
      for (let i = 0; i < Math.round(DAILY * s.share); i++) if (next() < rate) k++;
      return sum + k;
    }, 0));
  const watches = picks.map((id): Watch => {
    const m = c.monitors.find((x) => x.id === id)!;
    const roll = stream(`${c.id}:${id}`);
    const rateOn = (day: number) =>
      m.watch === "slice" ? p(changed, day) : c.slices.reduce((a, s) => a + s.share * p(s, day), 0);
    const daily = Array.from({ length: DAYS }, (_, day) => {
      if (m.watch === "none") return 0;
      let k = 0;
      for (let i = 0; i < REVIEWED; i++) if (roll() < rateOn(day)) k++;
      return k / REVIEWED;
    });
    const p0 = m.watch === "none" ? 0 : Math.max(FLOOR, rateOn(0));
    const line = m.watch === "none" ? 1 : alarmLine(p0, REVIEWED);
    // One odd day wakes nobody. Two in a row do.
    const at = daily.findIndex((x, day) => day > d.day && x > line && daily[day - 1] > line);
    return { id, daily, line, alarm: at < 0 ? null : at, sees: m.name };
  });
  const alarms = watches.map((w) => w.alarm).filter((x): x is number => x !== null);
  const caught = alarms.length ? Math.min(...alarms) : null;
  const end = caught ?? DAYS - 1;
  const perDay = DAILY * changed.share * residual(c, without, changed.id, d.rate);
  return { live: mean(reached) / DAILY, hurt: Math.round(perDay * (end - d.day + 1)), caught, reached, watches };
}
