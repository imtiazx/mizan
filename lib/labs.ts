// The calculations behind the book's labs. Everything here is simulated and repeatable.
// A "tuner" is a set of dials, a function that turns them into results, and goals to reach.

import { clamp, mean } from "./math.ts";
import { bell, chance, stream } from "./random.ts";

export interface Dial { id: string; label: string; what?: string; kind: "slide" | "switch"; min?: number; max?: number; step?: number; at: number; show?: (v: number) => string }
export interface Gauge { name: string; value: string; goal?: string; ok?: boolean }
export interface Bar { name: string; from?: number; v: number; label: string; tone: "good" | "bad" | "brand" | "dim" }
export interface Reading { gauges: Gauge[]; cells?: ("good" | "bad" | "warn" | "dim")[]; bars?: Bar[]; say: string }
export interface Tuner { dials: Dial[]; run: (v: Record<string, number>) => Reading; cellNote?: string }

const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
const usd = (x: number) => (Math.abs(x) >= 1e6 ? `$${(x / 1e6).toFixed(1)} M` : Math.abs(x) >= 1e3 ? `$${Math.round(x / 1e3)}k` : `$${x.toFixed(x < 10 ? 2 : 0)}`);

// ------------------------------------------------------------ Veldt in numbers

/** One year at Veldt Motors. Fictional, sized like a mid-size carmaker in one region. */
export const veldt = {
  visits: 96000, returned: 31000, ntf: 0.46, repeat: 0.19, days: 9.4,
  part: 410, labor: 165, handling: 95, loaner: 120,
};
export const perCase = veldt.part + veldt.labor + veldt.handling + veldt.loaner;
export const wasted = veldt.returned * veldt.ntf;
export const yearly = wasted * perCase;

/** How much voltage is left behind the connector. Below 9 V the control module dies.
 * `hand` is somebody moving the plug, from 0 to 1. It finds a worn pin even in a warm hall. */
export function contact(temp: number, shake: number, months: number, t: number, hand = 0) {
  const shrink = clamp((12 - temp) / 26);
  const wear = clamp(months / 30);
  const wobble = 0.5 + 0.5 * Math.sin(t * 7.1) * Math.sin(t * 2.3 + 1);
  const drop = 0.05 + 0.25 * wear + 9 * wear * shrink * (shake / 10) * wobble ** 1.6 * 1.5;
  return Math.max(0, 12.6 - drop - 8 * wear ** 2 * hand * (0.4 + 0.6 * wobble));
}

// --------------------------------------------------------------------- tuners

const business: Tuner = {
  dials: [
    { id: "use", label: "Workshops that really use it", kind: "slide", min: 5, max: 100, step: 5, at: 100, show: (v) => `${v}%` },
    { id: "cut", label: "Healthy parts no longer replaced", kind: "slide", min: 5, max: 80, step: 5, at: 60, show: (v) => `${v}%` },
    { id: "run", label: "Running cost per visit", kind: "slide", min: 0.2, max: 6, step: 0.2, at: 0.4, show: (v) => `$${v.toFixed(2)}` },
    { id: "build", label: "Cost to build and launch", kind: "slide", min: 0.4, max: 4, step: 0.1, at: 0.8, show: (v) => `$${v.toFixed(1)} M` },
  ],
  run(v) {
    const save = yearly * (v.use / 100) * (v.cut / 100);
    const run = veldt.visits * (v.use / 100) * v.run;
    const net = save - run;
    const months = net > 0 ? (v.build * 1e6) / net * 12 : Infinity;
    const sober = v.use <= 60 && v.cut <= 30 && v.run >= 1 && v.build >= 1.5;
    return {
      gauges: [
        { name: "Assumptions a careful person accepts", value: sober ? "Yes" : "Too rosy", goal: "Use at most 60%, cut at most 30%, at least $1 per visit, at least $1.5 M to build", ok: sober },
        { name: "Pays for itself after", value: Number.isFinite(months) ? `${months.toFixed(0)} ${months < 1.5 ? "month" : "months"}` : "Never", goal: "18 months or less", ok: months <= 18 },
      ],
      bars: [
        { name: "Saved per year", v: save / yearly, label: usd(save), tone: "good" },
        { name: "Running cost", v: run / yearly, label: usd(run), tone: "bad" },
        { name: "Build, once", v: (v.build * 1e6) / yearly, label: usd(v.build * 1e6), tone: "brand" },
        { name: "Wasted today", v: 1, label: usd(yearly), tone: "dim" },
      ],
      say: months <= 18 && sober ? "This case survives a skeptical finance team. Write the assumptions next to the number." : sober ? "Honest, but it pays back too late. Which lever would you defend in front of finance?" : "Anyone can make a business case look good at 100% adoption. Make it work with modest numbers.",
    };
  },
};

const FIELDS = ["symptom", "when", "weather", "road", "how often", "what changed"];
const prompt: Tuner = {
  dials: [
    { id: "role", label: "You are a world-class automotive expert", kind: "switch", at: 0, what: "Sounds good. 12 tokens." },
    { id: "fields", label: "A list of the six fields, each with a definition", kind: "switch", at: 0, what: "Says exactly what you want. 180 tokens." },
    { id: "shots", label: "Two worked examples", kind: "switch", at: 0, what: "Shows what good looks like. 420 tokens." },
    { id: "blank", label: "If it is not stated, write: not stated", kind: "switch", at: 0, what: "Gives it a way out. 20 tokens." },
    { id: "quote", label: "Quote the customer's words for every field", kind: "switch", at: 0, what: "Makes each field checkable. 60 tokens." },
    { id: "cause", label: "Also suggest the likely cause", kind: "switch", at: 1, what: "Helpful, or is it? 25 tokens." },
  ],
  cellNote: "60 customer notes with 6 fields each. Mint: right. Rose: made up. Orange: missed.",
  run(v) {
    const inventP = 0.2 * (v.blank ? 0.22 : 1) * (v.quote ? 0.35 : 1) * (v.fields ? 0.8 : 1) * (v.cause ? 1.7 : 1);
    const missP = 0.2 * (v.fields ? 0.36 : 1) * (v.shots ? 0.5 : 1) * (v.quote ? 0.95 : 1);
    const cells = Array.from({ length: 360 }, (_, i) => {
      const u = chance(`prompt:${i}`);
      return u < inventP ? ("bad" as const) : u > 1 - missP ? ("warn" as const) : ("good" as const);
    });
    const good = cells.filter((x) => x === "good").length / 360;
    const bad = cells.filter((x) => x === "bad").length / 360;
    const tokens = 90 + v.role * 12 + v.fields * 180 + v.shots * 420 + v.blank * 20 + v.quote * 60 + v.cause * 25;
    return {
      gauges: [
        { name: "Fields right", value: pct(good), goal: "90% or more", ok: good >= 0.9 },
        { name: "Fields made up", value: pct(bad, 1), goal: "3% or less", ok: bad <= 0.03 },
        { name: "Prompt length", value: `${tokens} tokens`, goal: "800 or less", ok: tokens <= 800 },
      ],
      cells,
      say: v.cause ? "Asking for a cause invites a story. The Listener's job is to listen." : !v.blank ? "It has no permission to leave a field empty, so it fills it." : good < 0.9 ? "Fewer inventions. Now it misses things. What would you show a new colleague?" : v.role ? "It works. Try removing the world-class expert and see how little happens." : "That is a prompt with a reason behind every line.",
    };
  },
};

export const jobs = [
  { id: "listen", name: "Listener", need: 88, tokens: 1400, q: [84, 91, 94] },
  { id: "find", name: "Librarian", need: 86, tokens: 5200, q: [79, 88, 92] },
  { id: "sort", name: "Sorter", need: 82, tokens: 500, q: [84, 88, 89] },
  { id: "act", name: "Mechanic", need: 88, tokens: 16000, q: [61, 82, 91] },
  { id: "look", name: "Investigators", need: 85, tokens: 2400, q: [66, 86, 90] },
];
const PRICE = [0.3, 2.5, 9];
const SIZE = ["Small", "Medium", "Large"];
const models: Tuner = {
  dials: jobs.map((x) => ({ id: x.id, label: x.name, what: `Needs a quality of ${x.need}. Reads and writes about ${x.tokens.toLocaleString("en-US")} tokens per case.`, kind: "slide" as const, min: 0, max: 2, step: 1, at: 2, show: (v: number) => SIZE[v] })),
  run(v) {
    const cost = jobs.reduce((a, x) => a + (x.tokens / 1e6) * PRICE[v[x.id]], 0);
    const ok = jobs.filter((x) => x.q[v[x.id]] >= x.need).length;
    return {
      gauges: [
        { name: "Jobs above their bar", value: `${ok} of 5`, goal: "All five", ok: ok === 5 },
        { name: "Model cost per case", value: `$${cost.toFixed(3)}`, goal: "$0.17 or less", ok: cost <= 0.17 },
      ],
      bars: jobs.map((x) => ({ name: x.name, v: x.q[v[x.id]] / 100, label: `${x.q[v[x.id]]}, needs ${x.need}`, tone: x.q[v[x.id]] >= x.need ? ("good" as const) : ("bad" as const) })),
      say: ok < 5 ? "Too small for at least one job. Which one really needs to think?" : cost > 0.17 ? "Everything works, and you are paying for talent you don't use." : "Right size for each job. In a real project these scores come from your own test set, never from a public ranking.",
    };
  },
};

const harness: Tuner = {
  dials: [
    { id: "steps", label: "Most steps per case", kind: "slide", min: 4, max: 30, step: 1, at: 30, show: (v) => String(v) },
    { id: "retry", label: "Retries when a tool fails", kind: "slide", min: 0, max: 4, step: 1, at: 0, show: (v) => String(v) },
    { id: "order", label: "Lock tools until earlier steps are done", kind: "switch", at: 0, what: "The part order stays closed until a test result exists." },
    { id: "loop", label: "Stop when the same call repeats three times", kind: "switch", at: 0, what: "A simple counter." },
    { id: "volt", label: "A person confirms high-voltage steps", kind: "switch", at: 0, what: "Costs the technician about a minute." },
    { id: "check", label: "Read the result back before reporting success", kind: "switch", at: 0, what: "Asks the system of record, not the model." },
  ],
  cellNote: "80 simulated repair cases. Mint: solved. Orange: handed over or stopped. Rose: went wrong.",
  run(v) {
    let cost = 0;
    const cells = Array.from({ length: 80 }, (_, i) => {
      const r = stream(`harness:${i}`);
      const need = 6 + Math.floor(r() * 8);
      const loops = r() < 0.16;
      const skips = r() < 0.14;
      const volts = r() < 0.09;
      const lies = r() < 0.1;
      let used = 0;
      let dead = false;
      for (let s = 0; s < need && !dead; s++) {
        let tries = 0;
        used++;
        while (r() < 0.09) {
          if (tries++ >= v.retry) { dead = true; break; }
          used++;
        }
      }
      if (loops) { used = v.loop ? Math.min(v.steps, used + 3) : v.steps; }
      const out = used > v.steps || (loops && !v.loop);
      used = Math.min(used, v.steps);
      cost += used * 0.031;
      if ((volts && !v.volt) || (skips && !v.order)) return "bad" as const;
      if (lies && !v.check) return "bad" as const;
      return out || dead ? ("warn" as const) : ("good" as const);
    });
    const good = cells.filter((x) => x === "good").length / 80;
    const bad = cells.filter((x) => x === "bad").length;
    const each = cost / 80;
    return {
      gauges: [
        { name: "Solved", value: pct(good), goal: "85% or more", ok: good >= 0.85 },
        { name: "Went wrong", value: String(bad), goal: "None", ok: bad === 0 },
        { name: "Model cost per case", value: usd(each), goal: "$0.35 or less", ok: each <= 0.35 },
      ],
      cells,
      say: bad ? "Same model, same prompt. These failures belong to the harness." : good < 0.85 ? "Safe now. Too many cases stop early. Tools fail sometimes, so what should happen then?" : each > 0.35 ? "Safe and capable, and slightly wasteful." : "You never touched the model. The harness did this.",
    };
  },
};

const PARTS: [string, number, number][] = [["Gateway and login", 0.12, 0.3], ["Search", 0.35, 0.5], ["Rerank", 0.4, 0.45], ["Model starts writing", 0.9, 0.55], ["Model finishes", 2.6, 0.4], ["Claim check", 1.3, 0.45]];
const speed: Tuner = {
  dials: [
    { id: "rerank", label: "Rerank the search results", kind: "switch", at: 1, what: "Better order, extra step." },
    { id: "check", label: "Check every claim before showing it", kind: "switch", at: 1, what: "Needed. Echo talks about brakes and batteries." },
    { id: "cache", label: "Cache the fixed part of the prompt", kind: "switch", at: 0, what: "The rules and examples are the same every time." },
    { id: "stream", label: "Show checked sentences as they are ready", kind: "switch", at: 0, what: "The technician starts reading earlier." },
    { id: "small", label: "Use the medium model for the answer", kind: "switch", at: 0, what: "It passed the bar in chapter 4." },
    { id: "side", label: "Search bulletins and history at the same time", kind: "switch", at: 0, what: "Two searches side by side instead of one after the other." },
  ],
  run(v) {
    const on = PARTS.filter(([n]) => (n !== "Rerank" || v.rerank) && (n !== "Claim check" || v.check));
    const scale = (n: string) => (n === "Search" ? (v.side ? 1 : 1.9) : n === "Model starts writing" ? (v.cache ? 0.45 : 1) * (v.small ? 0.7 : 1) : n === "Model finishes" ? (v.small ? 0.6 : 1) : 1);
    const r = stream("speed");
    const first: number[] = [];
    const all: number[] = [];
    for (let i = 0; i < 1500; i++) {
      let f = 0, a = 0;
      for (const [n, m, sd] of PARTS) {
        const x = m * scale(n) * Math.exp(bell(r, 0, sd));
        if (!on.some(([y]) => y === n)) continue;
        a += x;
        f += (n === "Model finishes" || n === "Claim check") && v.stream ? x * 0.22 : x;
      }
      first.push(f); all.push(a);
    }
    const q = (xs: number[], p: number) => [...xs].sort((x, y) => x - y)[Math.floor(p * xs.length)];
    let from = 0;
    const total = on.reduce((s, [n, m]) => s + m * scale(n), 0);
    const bars = on.map(([n, m]): Bar => {
      const w = m * scale(n);
      const b = { name: n, from: from / 7, v: w / 7, label: `${w.toFixed(1)} s`, tone: n === "Claim check" ? ("good" as const) : n.startsWith("Model") ? ("brand" as const) : ("dim" as const) };
      from += w;
      return b;
    });
    return {
      gauges: [
        { name: "First words, 95 of 100 people", value: `${q(first, 0.95).toFixed(1)} s`, goal: "3.5 seconds or less", ok: q(first, 0.95) <= 3.5 },
        { name: "Claims checked", value: v.check ? "Yes" : "No", goal: "Yes", ok: Boolean(v.check) },
        { name: "Whole answer, typical", value: `${total.toFixed(1)} s`, },
      ],
      bars,
      say: !v.check ? "Fast and unchecked is the wrong kind of fast here." : q(first, 0.95) <= 3.5 ? "Nothing important was removed. That is what tuning should look like." : "Look at the widest bars first. Saving half of a small bar is a hobby.",
    };
  },
};

/** Chance to notice a jump in the failure rate from p0 to p1 with n checked answers (normal approximation). */
export function power(p0: number, p1: number, n: number) {
  const cut = p0 + 1.645 * Math.sqrt((p0 * (1 - p0)) / n);
  const z = (cut - p1) / Math.sqrt((p1 * (1 - p1)) / n);
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? tail : 1 - tail;
}
const canary: Tuner = {
  dials: [
    { id: "share", label: "Share of workshops on the new version", kind: "slide", min: 1, max: 50, step: 1, at: 50, show: (v) => `${v}%` },
    { id: "days", label: "Days before you decide", kind: "slide", min: 1, max: 21, step: 1, at: 2, show: (v) => String(v) },
    { id: "look", label: "Answers checked by a person", kind: "slide", min: 10, max: 100, step: 10, at: 20, show: (v) => `${v}%` },
  ],
  run(v) {
    const daily = 260;
    const seen = daily * (v.share / 100) * v.days;
    const n = Math.round(seen * (v.look / 100));
    const p = n > 4 ? power(0.02, 0.06, n) : 0;
    const hurt = seen * 0.06 * (1 - v.look / 100 * 0.5);
    return {
      gauges: [
        { name: "Chance to notice", value: pct(p), goal: "90% or more", ok: p >= 0.9 },
        { name: "Bad answers that reach people", value: hurt.toFixed(0), goal: "12 or fewer", ok: Math.round(hurt) <= 12 },
        { name: "Answers a person must read", value: String(n), goal: "300 or fewer", ok: n <= 300 },
      ],
      bars: [
        { name: "Chance to notice", v: p, label: pct(p), tone: p >= 0.9 ? "good" : "bad" },
        { name: "People affected", v: Math.min(1, hurt / 60), label: hurt.toFixed(0), tone: hurt <= 12 ? "good" : "bad" },
        { name: "Reading work", v: Math.min(1, n / 600), label: String(n), tone: n <= 300 ? "good" : "bad" },
      ],
      say: p < 0.9 ? "The new version fails three times as often, and you would probably not notice." : hurt > 12 ? "You would notice. So would a lot of customers." : "Small, watched closely, and long enough to learn something.",
    };
  },
};
export const tuners: Record<string, Tuner> = { business, prompt, models, harness, speed, canary };

// ----------------------------------------------------------------- the Sorter

export interface Claim { id: string; region: 0 | 1; truth: boolean; score: number; asked: number }
/** 900 repair cases. `truth` means the part is healthy and should not be replaced. */
export function claims900(): Claim[] {
  const r = stream("sorter");
  return Array.from({ length: 900 }, (_, i) => {
    const region = (i % 3 === 2 ? 1 : 0) as 0 | 1;
    const truth = r() < 0.42;
    const score = clamp(truth ? bell(r, region ? 0.53 : 0.74, region ? 0.14 : 0.12) : bell(r, region ? 0.29 : 0.32, 0.13), 0.01, 0.99);
    // The same case after the Listener asked about weather, road and speed.
    const asked = region ? clamp(score + (truth ? 0.19 : 0.03), 0.01, 0.99) : score;
    return { id: `RO-${String(i + 1).padStart(4, "0")}`, region, truth, score, asked };
  });
}
export const climates = ["Mild", "Hot", "Cold"] as const;
export interface Sure { id: string; climate: 0 | 1 | 2; conf: number; right: boolean }
export function sureness(): Sure[] {
  const r = stream("sureness");
  return Array.from({ length: 1200 }, (_, i) => {
    const climate = (i % 12 < 6 ? 0 : i % 12 < 9 ? 1 : 2) as 0 | 1 | 2;
    const conf = clamp(0.5 + 0.5 * Math.sqrt(r()), 0.5, 0.995);
    return { id: `S-${i + 1}`, climate, conf, right: r() < clamp(conf - [0.02, 0.09, 0.3][climate] * (0.4 + 1.2 * (conf - 0.5))) };
  });
}

/** 240 claims, judged by engineers and by two AI judges. 0 supported, 1 contradicted, 2 not in the notes. */
export function judged(): { id: string; person: number; judge: number; strict: number }[] {
  const r = stream("judge");
  const pick = (odds: number[]) => { let u = r(); return Math.max(0, odds.findIndex((o) => (u -= o) < 0)); };
  const loose = [[0.97, 0.01, 0.02], [0.66, 0.3, 0.04], [0.6, 0.04, 0.36]];
  const strict = [[0.93, 0.02, 0.05], [0.12, 0.84, 0.04], [0.16, 0.04, 0.8]];
  return Array.from({ length: 240 }, (_, i) => {
    const u = r();
    const person = u < 0.84 ? 0 : u < 0.92 ? 1 : 2;
    return { id: `CLM-${i + 1}`, person, judge: pick(loose[person]), strict: pick(strict[person]) };
  });
}

export const TRIALS = 8;
/** 30 repair tasks, each given to the Mechanic 8 times. */
export function trials(): { id: string; wins: boolean[] }[] {
  const r = stream("trials");
  return Array.from({ length: 30 }, (_, i) => {
    const p = clamp(0.95 - 0.07 * (i % 6) - 0.1 * r(), 0.3, 0.98);
    return { id: `TSK-${i + 1}`, wins: Array.from({ length: TRIALS }, () => r() < p) };
  });
}

// ----------------------------------------------------------- the Investigators

export interface Car { id: string; ghost: boolean; tags: Record<string, string> }
export const views: { id: string; name: string; values: string[] }[] = [
  { id: "market", name: "Country", values: ["Norway", "Germany", "Spain", "Italy"] },
  { id: "part", name: "Part that was replaced", values: ["Control module", "12 V battery", "Screen", "Nothing"] },
  { id: "soft", name: "Software version", values: ["4.1", "4.2", "4.2.1"] },
  { id: "weather", name: "Weather at the fault", values: ["Below 5 degrees", "5 to 20", "Above 20"] },
  { id: "week", name: "Week it was built", values: ["1 to 11", "12 to 15", "16 to 26", "27 to 52"] },
  { id: "shop", name: "Workshop size", values: ["Large", "Medium", "Small"] },
];
/** 240 cars with electrical complaints. 60 of them keep coming back. */
export function fleet(): Car[] {
  const r = stream("fleet");
  const pick = (vals: string[], odds: number[]) => { let u = r(); return vals[Math.max(0, odds.findIndex((o) => (u -= o) < 0))]; };
  return Array.from({ length: 240 }, (_, i) => {
    const ghost = i < 60;
    return {
      id: `CAR-${String(i + 1).padStart(3, "0")}`, ghost,
      tags: {
        market: pick(views[0].values, ghost ? [0.36, 0.34, 0.16, 0.14] : [0.2, 0.36, 0.24, 0.2]),
        part: pick(views[1].values, ghost ? [0.42, 0.25, 0.18, 0.15] : [0.24, 0.26, 0.2, 0.3]),
        soft: pick(views[2].values, [0.3, 0.42, 0.28]),
        weather: pick(views[3].values, ghost ? [0.7, 0.24, 0.06] : [0.3, 0.42, 0.28]),
        week: pick(views[4].values, ghost ? [0.07, 0.8, 0.07, 0.06] : [0.24, 0.05, 0.31, 0.4]),
        shop: pick(views[5].values, [0.4, 0.35, 0.25]),
      },
    };
  });
}
/** For each value: cars, returning cars, and lift (how much more often than average). */
export function groupBy(cars: Car[], view: string) {
  const v = views.find((x) => x.id === view)!;
  const base = mean(cars.map((c) => (c.ghost ? 1 : 0)));
  return v.values.map((name) => {
    const mine = cars.filter((c) => c.tags[view] === name);
    const back = mine.filter((c) => c.ghost).length;
    return { name, cars: mine.length, back, rate: mine.length ? back / mine.length : 0, lift: mine.length ? back / mine.length / base : 0 };
  });
}

// ------------------------------------------------------------------- chunking

export const manual = `Connector C217 repair. Applies to V4 built in weeks 12 to 15.
1. Make the 12 V system safe. Disconnect the battery and wait two minutes.
2. Remove the left kick panel. C217 is the grey 14-pin connector.
3. Inspect ground pin 7. Dark powder on the pin means wear from vibration.
Limits for ground pins:
Pin | Largest voltage drop | Pull force
Pin 7 | 0.10 V | 60 N
Pins 1 to 6 | 0.20 V | 45 N
4. Replace the terminal with the gold plated kit. Never mix tin and gold.
5. Crimp with tool T-88 and pull test the crimp at the force shown above.
Warning: do not replace the body control module for this complaint.
6. Drive the car below 5 degrees on a rough road, or use the cold chamber.`;
/** Facts that must stay together in one piece to be useful. */
export const facts: { q: string; need: string[] }[] = [
  { q: "What is the largest voltage drop for pin 7?", need: ["Largest voltage drop", "Pin 7 | 0.10 V"] },
  { q: "Which cars does this apply to?", need: ["Connector C217 repair", "weeks 12 to 15"] },
  { q: "What may I not replace?", need: ["Warning:", "body control module"] },
  { q: "Which pins do these limits belong to?", need: ["Limits for ground pins", "Pins 1 to 6 | 0.20 V"] },
  { q: "Which terminal and which tool?", need: ["gold plated kit", "tool T-88", "Never mix"] },
];
export type Cut = "size" | "lines";
/** Cuts the manual into pieces, by a fixed number of characters or at line ends. */
export function chunks(size: number, overlap: number, cut: Cut): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  if (cut === "size") {
    const step = Math.max(20, size - overlap);
    for (let i = 0; i < manual.length; i += step) {
      out.push({ from: i, to: Math.min(manual.length, i + size) });
      if (i + size >= manual.length) break;
    }
    return out;
  }
  const ends = [...manual.matchAll(/\n/g)].map((m) => m.index! + 1).concat(manual.length);
  let from = 0;
  while (from < manual.length) {
    let to = ends.find((e) => e > from)!;
    for (const e of ends) if (e > from && e - from <= size) to = e;
    out.push({ from, to });
    if (to >= manual.length) break;
    const back = ends.filter((e) => e > from && e < to && to - e <= overlap);
    from = back.length ? back[0] : to;
  }
  return out;
}
export const answered = (cs: { from: number; to: number }[]) => facts.map((f) => cs.some((c) => f.need.every((x) => manual.slice(c.from, c.to).includes(x))));
