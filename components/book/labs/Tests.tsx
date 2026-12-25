"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { echo } from "@/content/book/echo";
import { couldHide, Z95 } from "@/lib/math";
import { stream } from "@/lib/random";
import { cost, evaluate, likeTraffic, lineup, TEST_BUDGET, TEST_PER_SLICE } from "@/lib/simulate";
import { Scene } from "../../Scene";
import { Badge, Caption, Goals, percent, Slide } from "../bits";
import { Readout, useWide } from "../chart";
import { useBook } from "../state";

const needed = (limit: number) => Math.ceil(Math.log(0.05) / Math.log(1 - limit));

/** Share out 400 tests between five kinds of cases, by pulling the columns. */
export function Towers({ id }: { id: string }) {
  const { s, set, finish } = useBook();
  const [open, setOpen] = useState("cold");
  const [box, w] = useWide();
  const [caught, setCaught] = useState<{ plan: string; share: Record<string, number> } | null>(null);
  const [run, setRun] = useState(0);
  const pull = useRef<string | null>(null);
  const used = Object.values(s.alloc).reduce((a, b) => a + b, 0);
  const left = TEST_BUDGET - used;
  const list = echo.slices.map((x) => ({ x, n: s.alloc[x.id], need: needed(x.limit) }));
  const enough = list.filter((t) => t.n >= t.need).length;
  useEffect(() => { if (enough === 5) finish(id); }, [enough, id, finish]);
  const x = echo.slices.find((q) => q.id === open)!;
  const n = s.alloc[open];
  const plan = JSON.stringify(s.alloc);
  const put = (k: string, want: number) => { setOpen(k); set((was) => { const others = Object.entries(was.alloc).reduce((a, [q, v]) => a + (q === k ? 0 : v), 0); return { alloc: { ...was.alloc, [k]: Math.max(0, Math.min(Math.round(want), TEST_PER_SLICE, TEST_BUDGET - others)) } }; }); };
  // Five columns, ten dots wide and at most twenty rows high.
  const ACROSS = 10, ROWS = TEST_PER_SLICE / ACROSS;
  const col = w / 5, cw = Math.min(col - 14, 116), d = cw / ACROSS, top = 34, base = top + ROWS * d, under = w < 520 ? 100 : 58, H = base + under;
  const move = (e: PointerEvent, k: string) => { if (pull.current !== k) return; const b = e.currentTarget.closest("svg")!.getBoundingClientRect(); put(k, Math.round((base - (e.clientY - b.top)) / d) * ACROSS); };
  // Suppose 5% of the answers are wrong everywhere. How often would each column notice?
  const tryIt = () => {
    const r = stream(`towers:${run}:${plan}`);
    setRun(run + 1);
    setCaught({ plan, share: Object.fromEntries(list.map((t) => { let hit = 0; for (let i = 0; i < 1000; i++) for (let q = 0; q < t.n; q++) if (r() < 0.05) { hit++; break; } return [t.x.id, hit / 1000]; })) });
  };
  const seen = caught?.plan === plan ? caught.share : null;
  return (
    <>
      <div className="mz-chart" ref={box}>
        <svg width={w} height={H} className="mz-columns">
          {list.map((t, i) => {
            const x0 = i * col + (col - cw) / 2, ok = t.n >= t.need, y = base - Math.ceil(t.n / ACROSS) * d, line = base - (t.need / ACROSS) * d;
            return (
              <g key={t.x.id} data-ok={ok} data-open={t.x.id === open} role="slider" tabIndex={0} aria-label={`Tests for: ${t.x.name}`} aria-valuemin={0} aria-valuemax={TEST_PER_SLICE} aria-valuenow={t.n} aria-valuetext={`${t.n} tests, ${t.need} needed`}
                onFocus={() => setOpen(t.x.id)} onKeyDown={(e) => { const k = e.key === "ArrowUp" || e.key === "ArrowRight" ? 5 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -5 : 0; if (k) { e.preventDefault(); put(t.x.id, t.n + k); } }}
                onPointerDown={(e) => { pull.current = t.x.id; e.currentTarget.setPointerCapture(e.pointerId); move(e, t.x.id); }} onPointerMove={(e) => move(e, t.x.id)} onPointerUp={() => { pull.current = null; }} onPointerCancel={() => { pull.current = null; }}>
                <rect x={i * col} y={0} width={col} height={H} fill="transparent" />
                <rect x={x0} y={top} width={cw} height={ROWS * d} rx="4" className="well" />
                {Array.from({ length: t.n }, (_, q) => <circle key={q} cx={x0 + ((q % ACROSS) + 0.5) * d} cy={base - (Math.floor(q / ACROSS) + 0.5) * d} r={d * 0.34} />)}
                <path d={`M${x0 - 5} ${line}H${x0 + cw + 5}`} className="need" />
                <rect x={x0 + cw / 2 - 17} y={y - 13} width="34" height="8" rx="4" className="grip" />
                <text x={x0 + cw / 2} y={16} textAnchor="middle" className="name">{seen ? `${Math.round(seen[t.x.id] * 100)}% noticed` : t.n}</text>
                <foreignObject x={i * col + 2} y={base + 6} width={col - 4} height={under - 6}><p>{t.x.name}<small>{Math.round(t.x.share * 100)}% of cases</small></p></foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mz-toolbar"><button type="button" className="btn" onClick={tryIt}>Hide a 5% fault, 1,000 times</button><button type="button" className="mz-ghost" onClick={() => set({ alloc: likeTraffic(echo) })}>Copy real traffic</button><button type="button" className="mz-ghost" onClick={() => set({ alloc: Object.fromEntries(echo.slices.map((q) => [q.id, 80])) })}>All the same</button></div>
      <Readout list={[["Tests left", left], ["Kinds with enough tests", `${enough} of 5`, enough === 5 ? "good" : "brand"], [`${x.name}: could still hide`, percent(couldHide(n)), couldHide(n) <= x.limit ? "good" : "bad"]]} />
      <p className="mz-soft">Pull a column up or down. The line across it marks how many clean tests rule out the limit for that kind of case. {seen ? "The numbers on top say how often your plan would have noticed a real 5% fault." : ""}</p>
    </>
  );
}

const places = ["Before the model", "Around the data", "After the model", "A person"];
/** The controls. The attack lab uses the same list, so a fix can be tried on the spot. */
export function Controls() {
  const { s, set } = useBook();
  const spent = cost(echo, s.design);
  const order = lineup(echo, s.design).map((k) => k.id);
  return (
    <div>
      <p className="mz-budget" aria-live="polite"><span aria-hidden="true">{Array.from({ length: echo.budget }, (_, i) => <i key={i} data-on={i < spent} />)}</span>{spent} of {echo.budget} effort points used. You can&rsquo;t afford everything, and neither can a real project.</p>
      <ul className="mz-controls">
        {echo.controls.map((k) => {
          const on = s.design.includes(k.id);
          return (
            <li key={k.id}><button type="button" aria-pressed={on} disabled={!on && spent + k.cost > echo.budget} onClick={() => set((x) => ({ design: x.design.includes(k.id) ? x.design.filter((d) => d !== k.id) : [...x.design, k.id] }))}>
              <i aria-hidden="true">{on ? order.indexOf(k.id) + 1 : "+"}</i><span><strong>{k.name}</strong><small>{k.what}</small></span><em>{places[k.place]}. {k.cost} {k.cost === 1 ? "point" : "points"}</em>
            </button></li>
          );
        })}
      </ul>
    </div>
  );
}

const words = { clear: "Within the limit", thin: "Too few tests to say", over: "Above the limit" };
const TOP = 0.6;
/** The full test run: your tests from chapter 3 against your controls. */
export function Score({ id }: { id: string }) {
  const { s, finish, set } = useBook();
  const [open, setOpen] = useState("cold");
  const score = useMemo(() => evaluate(echo, s.design, s.alloc), [s.design, s.alloc]);
  const won = score.slices.every((x) => x.state === "clear");
  useEffect(() => { if (won) finish(id); }, [won, id, finish]);
  const x = score.slices.find((q) => q.slice.id === open)!;
  const fails = score.outcomes.filter((o) => o.reached && o.row.slice === open).slice(0, 3);
  const flow = useMemo(() => ({ gates: lineup(echo, s.design).map((k) => ({ id: k.id, name: k.name, place: k.place })), travelers: score.outcomes.map((o) => ({ bad: o.formed, stop: o.stoppedBy, late: o.blockedGood })), from: "Test cases", to: "People" }), [score, s.design]);
  return (
    <>
      <Scene make={() => import("@/lib/scenes/flow")} data={flow} label={`${score.tested} test cases stream through Echo. ${s.design.length} controls in place.`}><Badge>Your {score.tested} tests, simulated</Badge><Caption>Rose dots are turning into a wrong answer. Each numbered gate is one of your controls.</Caption></Scene>
      <Controls />
      <div className="mz-score">
        <ul>
          {score.slices.map((q) => (
            <li key={q.slice.id}><button type="button" aria-pressed={q.slice.id === open} data-state={q.state} onClick={() => setOpen(q.slice.id)}>
              <span>{q.slice.name}<small>{q.n ? `${q.k} of ${q.n} failed` : "not tested"}</small></span>
              <i aria-hidden="true"><b style={{ left: `${(Math.min(TOP, q.low) / TOP) * 100}%`, width: `${((Math.min(TOP, q.high) - Math.min(TOP, q.low)) / TOP) * 100}%` }} />{q.n > 0 && <u style={{ left: `${(Math.min(TOP, q.rate) / TOP) * 100}%` }} />}<s style={{ left: `${(q.slice.limit / TOP) * 100}%` }} /></i>
              <em>{words[q.state]}</em>
            </button></li>
          ))}
        </ul>
        <p className="mz-soft">Dot: what you measured. Bar: where the true rate probably is. Black mark: the limit Veldt set for the supervised pilot. On average {percent(score.overall)} fail, give or take {percent(Z95 * score.se)}.</p>
        <div className="mz-found"><p><strong>{x.slice.name}:</strong> between {percent(x.low)} and {percent(x.high)} fail. {x.state === "over" ? "More tests won't help. The design has to change." : x.state === "thin" ? "It may be fine. You can't prove it yet. Give it more tests." : "Even the unlucky end is within the limit."}</p>
          {fails.length > 0 && <ul>{fails.map((o) => <li key={o.row.id}><q>{o.row.text}</q><small>{echo.modes[x.slice.mode]}. {o.row.id}</small></li>)}</ul>}</div>
      </div>
      <div className="mz-two">
        <div className="mz-stack"><h4>Your test plan from chapter 3</h4>{echo.slices.map((q) => <Slide key={q.id} label={q.name} value={s.alloc[q.id]} min={0} max={TEST_PER_SLICE} step={5} onChange={(v) => set((was) => { const others = Object.entries(was.alloc).reduce((a, [k, n]) => a + (k === q.id ? 0 : n), 0); return { alloc: { ...was.alloc, [q.id]: Math.max(0, Math.min(v, TEST_BUDGET - others)) } }; })} />)}</div>
        <Goals list={[{ name: "Groups within the limit", value: `${score.slices.filter((q) => q.state === "clear").length} of 5`, goal: "All five, uncertainty included", ok: won }, { name: "Tests used", value: `${score.tested} of ${TEST_BUDGET}` }]} />
      </div>
    </>
  );
}
