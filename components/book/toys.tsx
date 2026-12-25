"use client";

import { useMemo, useState } from "react";
import { choose, mcnemar } from "@/lib/math";
import { bell, stream } from "@/lib/random";
import { sound } from "@/lib/sound";
import { percent, Slide, Switch } from "./bits";
import { Bars, Readout, useDial, useWide } from "./chart";

const many = (n: number) => n.toLocaleString("en-US");

/** The same exam, taken again and again. Shows how far a single result can be off. */
export function Sample() {
  const [p, setP] = useState(0.12);
  const [n, setN] = useState(25);
  const [got, setGot] = useState<number[]>([]);
  const [run, setRun] = useState(0);
  const again = () => setGot([]);
  const take = (k: number) => {
    const r = stream(`sample:${run}:${n}:${p}`);
    setGot([...got, ...Array.from({ length: k }, () => { let f = 0; for (let i = 0; i < n; i++) if (r() < p) f++; return f / n; })].slice(-20000));
    setRun(run + 1);
    sound.string(k > 1 ? 5 : 2, 0.4);
  };
  const B = 40, top = 0.4;
  const bars = useMemo(() => { const c = Array(B).fill(0); for (const x of got) c[Math.min(B - 1, Math.floor((x / top) * B + 1e-9))]++; return c as number[]; }, [got]);
  const half = 1.96 * Math.sqrt((p * (1 - p)) / n);
  const inside = got.filter((x) => Math.abs(x - p) <= half + 1e-9).length;
  const last = got[got.length - 1];
  return (
    <>
      <Bars bars={bars.map((v, i) => { const x = (i / B) * top; return { v, tone: Math.abs(x - p) <= half ? "brand" : "bad" }; })} label={`Results of ${got.length} exams`} mark={[{ at: Math.round((p / top) * B), name: `True rate ${percent(p, 0)}` }]} ticks={[[0, "0%"], [10, "10%"], [20, "20%"], [30, "30%"], [39, "39% or more"]]} tip={(i) => `${many(bars[i])} exams said ${i === B - 1 ? "39% or more" : `about ${i}%`}`} />
      <div className="mz-knobs"><Slide label="True failure rate" value={Math.round(p * 100)} min={1} max={25} show={percent(p, 0)} onChange={(v) => { setP(v / 100); again(); }} /><Slide label="Tests per exam" value={n} min={10} max={400} step={5} onChange={(v) => { setN(v); again(); }} /></div>
      <div className="mz-toolbar"><button type="button" className="btn" onClick={() => take(1000)}>Take 1,000 exams</button><button type="button" className="mz-ghost" onClick={() => take(1)}>Take one</button>{got.length > 0 && <button type="button" className="mz-ghost" onClick={again}>Clear</button>}</div>
      <Readout list={[["Exams", many(got.length)], ["Last one said", last === undefined ? "Nothing yet" : percent(last, 1)], ["Within the formula's range", got.length ? percent(inside / got.length, 0) : "Should be about 95%", "brand"], ["Formula says", `± ${(half * 100).toFixed(1)} points`]]} />
    </>
  );
}

/** Fair coins as a stand-in for "the change did nothing". */
export function Coins() {
  const [fixed, setFixed] = useState(14);
  const [broke, setBroke] = useState(3);
  const [c, setC] = useState<{ n: number; heads: number[]; last: boolean[] }>({ n: 0, heads: [], last: [] });
  const [run, setRun] = useState(0);
  const N = Math.max(1, fixed + broke);
  const wild = Math.max(fixed, broke);
  const same = c.heads.length === N + 1 ? c : { n: 0, heads: Array(N + 1).fill(0) as number[], last: [] };
  const toss = (k: number) => {
    const r = stream(`coins:${run}:${N}`);
    const heads = [...same.heads];
    let last: boolean[] = [];
    for (let i = 0; i < k; i++) { last = Array.from({ length: N }, () => r() < 0.5); heads[last.filter(Boolean).length]++; }
    setC({ n: same.n + k, heads, last });
    setRun(run + 1);
    sound.string(k > 1 ? 6 : 3, 0.4);
  };
  const odd = (h: number) => h >= wild || h <= N - wild;
  const share = same.n ? same.heads.reduce((a, v, h) => a + (odd(h) ? v : 0), 0) / same.n : 0;
  const shown = same.last.length ? same.last : Array.from({ length: N }, (_, i) => i < fixed);
  return (
    <>
      <div className="mz-coins" aria-hidden="true">{shown.map((h, i) => <i key={i} data-h={h} style={{ transitionDelay: `${i * 12}ms` }} />)}</div>
      <p className="mz-soft">{same.last.length ? `Last toss: ${same.last.filter(Boolean).length} fixed, ${same.last.filter((x) => !x).length} broken.` : `Our real result: ${fixed} fixed, ${broke} broken. Could ${N} coins do that?`}</p>
      <Bars height={190} bars={same.heads.map((v, h) => ({ v: same.n ? v : choose(N, h), tone: odd(h) ? "bad" : same.n ? "brand" : "dim" }))} label="How often each result came up" ticks={[[0, "0 fixed"], [Math.round(N / 2), String(Math.round(N / 2))], [N, `${N}`]]} mark={[{ at: fixed, name: "Our result" }]} tip={(h) => (same.n ? `${h} fixed: ${many(same.heads[h])} of ${many(same.n)} tosses` : `${h} fixed: expected in ${percent(choose(N, h) / 2 ** N, 1)} of tosses`)} />
      <div className="mz-knobs"><Slide label="Cases fixed" value={fixed} min={0} max={25} onChange={setFixed} /><Slide label="Cases broken" value={broke} min={0} max={25} onChange={setBroke} /></div>
      <div className="mz-toolbar"><button type="button" className="btn" onClick={() => toss(5000)}>Toss 5,000 times</button><button type="button" className="mz-ghost" onClick={() => toss(1)}>Toss once</button></div>
      <Readout list={[["Tosses", many(same.n)], ["As lopsided as ours", same.n ? percent(share, 1) : "Toss to find out", "bad"], ["The test's p-value", mcnemar(fixed, broke).toFixed(3)], ["Verdict", mcnemar(fixed, broke) < 0.05 ? "Hardly luck" : "Could be luck"]]} />
    </>
  );
}

/** Two ways to be wrong, two prices, one crossing. */
export function Cost() {
  const [p, setP] = useState(0.5);
  const [part, setPart] = useState(790);
  const [detour, setDetour] = useState(140);
  const [box, w] = useWide();
  const H = 250, l = 6, r = 6, t = 26, b = H - 28;
  const max = Math.max(part, detour);
  const x = (q: number) => l + q * (w - l - r), y = (c: number) => b - (c / max) * (b - t);
  const cross = detour / (detour + part);
  const swap = p * part, test = (1 - p) * detour;
  const dial = useDial({ value: p, lo: 0, hi: 1, step: 0.01, left: l, right: r, put: setP, label: "Chance that the part is healthy", show: percent(p, 0) });
  const flip = x(p) > w * 0.6;
  return (
    <>
      <div className="mz-chart" ref={box}>
        <svg width={w} height={H} {...dial}>
          <rect x={x(0)} y={t} width={x(cross) - x(0)} height={b - t} className="zone" data-t="dim" />
          <rect x={x(cross)} y={t} width={x(1) - x(cross)} height={b - t} className="zone" data-t="good" />
          <path d={`M${x(0)} ${y(0)}L${x(1)} ${y(part)}`} className="line" data-t="bad" /><path d={`M${x(0)} ${y(detour)}L${x(1)} ${y(0)}`} className="line" data-t="brand" />
          <path d={`M0 ${b}H${w}`} className="axis" />
          <text x={x(1) - 4} y={Math.max(t + 12, y(part) + 4)} textAnchor="end" className="name" data-t="bad" dy={part > detour * 1.2 ? 20 : 0}>Replace it</text><text x={x(0) + 6} y={y(detour) - 8} className="name" data-t="brand">Test first</text>
          <text x={x(0) + 2} y={H - 8}>Surely broken</text><text x={x(1) - 2} y={H - 8} textAnchor="end">Surely healthy</text>
          <circle cx={x(cross)} cy={y(cross * part)} r="5" className="dot" />
          <g className="handle"><path d={`M${x(p)} ${t - 6}V${b}`} /><rect x={x(p) - 5} y={(t + b) / 2 - 17} width="10" height="34" rx="5" /><circle cx={x(p)} cy={y(swap)} r="5" data-t="bad" /><circle cx={x(p)} cy={y(test)} r="5" data-t="brand" /><text x={x(p) + (flip ? -9 : 9)} y={t + 4} textAnchor={flip ? "end" : "start"}>{percent(p, 0)} likely healthy</text></g>
        </svg>
      </div>
      <div className="mz-knobs"><Slide label="A healthy part thrown away costs" value={part} min={50} max={2000} step={10} show={`$${part}`} onChange={setPart} /><Slide label="An unneeded test costs" value={detour} min={10} max={800} step={10} show={`$${detour}`} onChange={setDetour} /></div>
      <Readout list={[["Replace it, expected cost", `$${swap.toFixed(0)}`, "bad"], ["Test first, expected cost", `$${test.toFixed(0)}`, "brand"], ["Better here", swap > test ? "Test first" : "Replace it"], ["The line belongs at", cross.toFixed(2), "good"]]} />
    </>
  );
}

/** 1,000 answer times. The average looks fine while a few people wait for ages. */
export function Tail() {
  const [stuck, setStuck] = useState(false);
  const [at, setAt] = useState(3);
  const [box, w] = useWide();
  const times = useMemo(() => {
    const r = stream("tail");
    return Array.from({ length: 1000 }, () => { const x = 1.9 * Math.exp(bell(r, 0, 0.38)); const slow = r() < 0.03; const y = 7 + r() * 5; return stuck && slow ? y : x; }).sort((a, b) => a - b);
  }, [stuck]);
  const q = (f: number) => times[Math.min(999, Math.ceil(f * 1000) - 1)];
  const mean = times.reduce((a, b) => a + b, 0) / 1000;
  const top = 12, H = 230, base = H - 26, B = 60;
  const x = (s: number) => (Math.min(top, s) / top) * w;
  const bins = useMemo(() => { const c = Array(B).fill(0) as number[]; for (const s of times) c[Math.min(B - 1, Math.floor((s / top) * B))]++; return c; }, [times]);
  const max = Math.max(...bins);
  const served = times.filter((s) => s <= at).length / 1000;
  const dial = useDial({ value: at, lo: 0.2, hi: top, step: 0.1, left: 0, right: 0, put: setAt, label: "Seconds", show: `${at.toFixed(1)} seconds` });
  const flip = x(at) > w * 0.55;
  return (
    <>
      <div className="mz-chart" ref={box}>
        <svg width={w} height={H} {...dial}>
          {[0.33, 0.66, 1].map((g) => <path key={g} d={`M0 ${base - g * (base - 34)}H${w}`} className="grid" />)}
          {bins.map((v, i) => { const h = v ? Math.max(3, (v / max) * (base - 34)) : 0; return <rect key={i} x={(i / B) * w + 1} width={w / B - 2} y={base - h} height={h} rx="2" data-t={((i + 0.5) / B) * top <= at ? "brand" : i > B * 0.55 ? "bad" : "dim"} />; })}
          <path d={`M0 ${base}H${w}`} className="axis" />
          {[0, 3, 6, 9].map((s) => <text key={s} x={x(s) + 2} y={H - 8}>{s} s</text>)}<text x={w - 2} y={H - 8} textAnchor="end">12 s</text>
          <path d={`M${x(mean)} 34V${base}`} className="mean" />
          <g className="handle"><path d={`M${x(at)} 12V${base}`} /><rect x={x(at) - 5} y={H / 2 - 17} width="10" height="34" rx="5" /><text x={x(at) + (flip ? -10 : 10)} y={18} textAnchor={flip ? "end" : "start"}>{percent(served, 1)} served after {at.toFixed(1)} s</text></g>
        </svg>
      </div>
      <div className="mz-toolbar">{([["p50", 0.5], ["p95", 0.95], ["p99", 0.99]] as const).map(([n, f]) => <button key={n} type="button" className="mz-ghost" onClick={() => { setAt(Math.ceil(q(f) * 10) / 10); sound.string(n === "p50" ? 2 : n === "p95" ? 4 : 6, 0.4); }}>Go to {n}</button>)}</div>
      <Switch label="Let 3% of the requests get stuck" what="A tool that times out, a queue that is full." on={stuck} onChange={setStuck} />
      <Readout list={[["Average (dashed)", `${mean.toFixed(1)} s`], ["p50", `${q(0.5).toFixed(1)} s`], ["p95", `${q(0.95).toFixed(1)} s`], ["p99", `${q(0.99).toFixed(1)} s`, stuck ? "bad" : undefined]]} />
    </>
  );
}

/** Cases walk down a chain of steps. Each step breaks some of them. */
export function Chain() {
  const [p, setP] = useState(98);
  const [n, setN] = useState(20);
  const [c, setC] = useState<{ sent: number; broke: number[]; last: number | null }>({ sent: 0, broke: [], last: null });
  const [run, setRun] = useState(0);
  const reset = () => setC({ sent: 0, broke: [], last: null });
  const send = (k: number) => {
    const r = stream(`chain:${run}:${p}:${n}`);
    const broke = Array.from({ length: n }, (_, i) => c.broke[i] ?? 0);
    let last: number | null = null;
    for (let i = 0; i < k; i++) { let s = 0; while (s < n && r() < p / 100) s++; last = s; if (s < n) broke[s]++; }
    setC({ sent: c.sent + k, broke, last });
    setRun(run + 1);
    sound.string(k > 1 ? 6 : 3, 0.4);
  };
  const through = c.sent ? 1 - c.broke.reduce((a, b) => a + b, 0) / c.sent : 0;
  const max = Math.max(1, ...c.broke);
  return (
    <>
      <ol className="mz-links" key={run}>{Array.from({ length: n }, (_, i) => <li key={i} title={`Step ${i + 1}: ${c.broke[i] ?? 0} broke here`} data-t={c.last === null ? undefined : i < c.last ? "good" : i === c.last ? "bad" : undefined} style={{ animationDelay: `${i * 40}ms` }}><i style={{ height: `${((c.broke[i] ?? 0) / max) * 100}%` }} /><b>{i + 1}</b></li>)}</ol>
      <p className="mz-soft">{c.last === null ? "Each link is one step of an agent." : c.last === n ? "The last case made it to the end." : `The last case broke at step ${c.last + 1}. Everything after it never happened.`}</p>
      <div className="mz-knobs"><Slide label="Each step is right" value={p} min={80} max={100} show={`${p}%`} onChange={(v) => { setP(v); reset(); }} /><Slide label="Steps in a row" value={n} min={1} max={30} onChange={(v) => { setN(v); reset(); }} /></div>
      <div className="mz-toolbar"><button type="button" className="btn" onClick={() => send(1000)}>Send 1,000 cases</button><button type="button" className="mz-ghost" onClick={() => send(1)}>Send one</button></div>
      <Readout list={[["Cases sent", many(c.sent)], ["Reached the end", c.sent ? percent(through, 0) : "Send some", "brand"], ["Formula says", percent((p / 100) ** n, 0)]]} />
    </>
  );
}
