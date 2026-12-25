"use client";

import { useEffect, useMemo, useState } from "react";
import { beliefs } from "@/content/book/bench";
import { claims900, climates, sureness, type Claim } from "@/lib/labs";
import { bins, brier, ece, precision, recall, tally } from "@/lib/math";
import { Scene } from "../../Scene";
import { useDial, useWide } from "../chart";
import { Badge, Caption, Goals, percent, Pick, Slide, Switch } from "../bits";
import { useAnswer, useBook } from "../state";

const BINS = 80;
/** 900 cases as dots, stacked by score. The line can be dragged, and every dot tells its story. */
function Piles({ rows, asked, cut, put }: { rows: Claim[]; asked: boolean; cut: number; put: (v: number) => void }) {
  const [box, w] = useWide();
  const [over, setOver] = useState<number | null>(null);
  const cell = w / BINS, r = Math.min(3.4, cell * 0.42), rise = r * 2 + 0.6;
  const spots = useMemo(() => {
    const high: Record<string, number> = {};
    // Healthy parts go on top, so both kinds stay readable inside a stack.
    return rows.map((x, i) => ({ x, i })).sort((a, b) => Number(a.x.truth) - Number(b.x.truth)).map(({ x, i }) => { const v = asked ? x.asked : x.score; const c = Math.min(BINS - 1, Math.floor(v * BINS)); const k = `${x.region}:${c}`; high[k] = (high[k] ?? 0) + 1; return { x, i, v, c, n: high[k] - 1 }; }).sort((a, b) => a.i - b.i);
  }, [rows, asked]);
  const tall = [0, 1].map((g) => Math.max(...spots.filter((q) => q.x.region === g).map((q) => q.n + 1)) * rise);
  const top = 40, base = [top + tall[0], top + tall[0] + 34 + tall[1]], H = base[1] + 26;
  const dial = useDial({ value: cut, lo: 0, hi: 1, step: 0.01, left: 0, right: 0, put: (v) => put(Math.max(0.1, Math.min(0.95, v))), label: "Test the wiring first above this score", show: cut.toFixed(2) });
  const tone = (x: Claim, v: number) => (x.truth ? (v >= cut ? "good" : "bad") : v >= cut ? "late" : "dim");
  const o = over === null ? null : spots[over];
  return (
    <div className="mz-chart" ref={box}>
      <svg width={w} height={H} {...dial} onPointerOver={(e) => { const k = (e.target as Element).getAttribute("data-k"); setOver(k === null ? null : Number(k)); }} onPointerLeave={() => setOver(null)}>
        <rect x={cut * w} y={24} width={w - cut * w} height={base[1] - 24} className="zone" data-t="good" />
        {base.map((y, g) => <g key={y}><path d={`M0 ${y + 1}H${w}`} className="axis" /><text x="2" y={y - tall[g] - 6} className="name">{g ? "Cold regions" : "Mild regions"}</text></g>)}
        <g className="pile">{spots.map((q) => <circle key={q.i} data-k={q.i} r={r} style={{ transform: `translate(${((q.c + 0.5) * cell).toFixed(1)}px, ${(base[q.x.region] - r - 1 - q.n * rise).toFixed(1)}px)` }} data-t={tone(q.x, q.v)} />)}</g>
        <text x="2" y={H - 7}>Surely broken</text><text x={w - 2} y={H - 7} textAnchor="end">Surely healthy</text>
        <g className="handle"><path d={`M${cut * w} 22V${base[1]}`} /><rect x={cut * w - 5} y={(top + base[1]) / 2 - 17} width="10" height="34" rx="5" /><text x={cut * w - 9} y={15} textAnchor="end">Replace the part</text><text x={cut * w + 9} y={15}>Test the wiring first</text></g>
      </svg>
      <p className="mz-tip" data-on={Boolean(o)}>{o ? `${o.x.id}: score ${o.v.toFixed(2)}. The part was ${o.x.truth ? "healthy" : "broken"}. Echo says: ${o.v >= cut ? "test first" : "replace it"}.` : `Line at ${cut.toFixed(2)}. Mint: healthy part saved. Rose: healthy part thrown away. Pale: broken part.`}</p>
    </div>
  );
}

/** Move the line between "replace the part" and "test the wiring first". */
export function Line({ id }: { id: string }) {
  const rows = useMemo(claims900, []);
  const [cut, setCut] = useState(0.7);
  const [asked, setAsked] = useState(false);
  const { finish } = useBook();
  const of = (g: number) => tally(rows.filter((r) => r.region === g).map((r) => ({ truth: r.truth, score: asked ? r.asked : r.score })), cut);
  const a = of(0), b = of(1);
  const saved = a.tp + b.tp, late = a.fp + b.fp;
  const cost = (a.fn + b.fn) * 790 + late * 140;
  const gap = Math.abs(recall(a) - recall(b));
  const goals = [
    { name: "Cost of all mistakes", value: `$${cost.toLocaleString("en-US")}`, goal: "$20,000 or less", ok: cost <= 20000 },
    { name: "Gap between regions", value: percent(gap, 0), goal: "5% or less", ok: gap <= 0.05 },
    { name: "Healthy parts saved", value: `${saved} of ${saved + a.fn + b.fn}` },
  ];
  const won = goals.every((g) => g.ok !== false);
  useEffect(() => { if (won) finish(id); }, [won, id, finish]);
  return (
    <>
<Piles rows={rows} asked={asked} cut={cut} put={setCut} />
      <div className="mz-two">
        <div className="mz-stack">
          <Switch label="Let the Listener ask about weather and road first" what="More facts in the story, better scores for faults that hide in the cold." on={asked} onChange={setAsked} />
          <p className="mz-soft">Throwing away a healthy part costs $790. Testing the wiring of a broken part first costs $140 in time.</p>
        </div>
        <table className="mz-matrix"><thead><tr><th /><th>Part is healthy</th><th>Part is broken</th></tr></thead><tbody>
          <tr><th>Test wiring first</th><td data-t="good">{a.tp + b.tp}<small>right</small></td><td>{late}<small>delayed</small></td></tr>
          <tr><th>Replace the part</th><td data-t="bad">{a.fn + b.fn}<small>wasted</small></td><td data-t="good">{a.tn + b.tn}<small>right</small></td></tr></tbody></table>
      </div>
      <Goals list={goals} />
      <p className="mz-soft">Precision {percent(precision({ tp: saved, fp: late, fn: 0, tn: 0 }), 0)}, recall {percent(recall(a), 0)} in mild and {percent(recall(b), 0)} in cold regions. {won ? "You fixed the cause, a missing question, and not only the symptom." : gap > 0.05 ? "Workshops in the cold lose. They never did anything wrong." : "Fair now. Is it also affordable?"}</p>
    </>
  );
}

/** Said against true, for three climates. */
export function Sure({ id }: { id: string }) {
  const all = useMemo(sureness, []);
  const [guess, save] = useAnswer<number>(id);
  const [g, setG] = useState(80);
  const [cut, setCut] = useState(0.5);
  const { finish } = useBook();
  const shown = guess !== undefined;
  const by = useMemo(() => climates.map((_, l) => bins(all.filter((a) => a.climate === l), 5, 0.5)), [all]);
  const data = useMemo(() => ({
    rows: [...climates], cols: by[0].map((b) => `${Math.round(b.from * 100)} to ${Math.round(b.to * 100)}%`), tall: 2,
    cells: by.map((r, l) => r.map((b) => ({ solid: shown || l === 0 ? b.was : 0, shell: b.said, tone: b.from < cut - 0.001 || (!shown && l > 0) ? ("dim" as const) : b.said - b.was > 0.12 ? ("bad" as const) : ("good" as const), label: l === 2 ? (shown ? `${Math.round(b.was * 100)}%` : "?") : l === 0 ? `${Math.round(b.was * 100)}` : undefined }))),
  }), [by, shown, cut]);
  const hi = all.filter((a) => a.climate === 2 && a.conf >= 0.85);
  const truth = hi.filter((a) => a.right).length / hi.length;
  return (
    <div className="mz-two">
      <Scene make={() => import("@/lib/scenes/bars")} data={data} label="Columns for three climates. The outline shows stated confidence, the solid part shows how often it was right."><Badge>1,200 simulated answers</Badge><Caption>Outline: how sure it said it was. Solid: how often it was right.</Caption></Scene>
      <div className="mz-stack">
        {!shown ? (
          <>
            <p className="mz-big">In mild climates the columns fill their outlines. The Sorter now says it is about 90% sure about a case from the cold. How often is it right?</p>
            <Slide label="Your estimate" value={g} min={30} max={100} show={`${g}%`} onChange={setG} />
            <button type="button" className="btn" onClick={() => { save(g); finish(id, Math.abs(g - truth * 100) < 8); }}>Show me</button>
          </>
        ) : (
          <>
            <p className="mz-big">{percent(truth, 0)}. You said {guess}%.</p>
            <Slide label="Hand over to a person below" value={cut} min={0.5} max={0.98} step={0.02} show={percent(cut, 0)} onChange={setCut} />
            <Goals list={climates.map((name, l) => { const xs = all.filter((a) => a.climate === l); const kept = xs.filter((a) => a.conf >= cut); const wrong = kept.length ? kept.filter((a) => !a.right).length / kept.length : 0; return { name, value: `${percent(wrong, 0)} wrong`, goal: `answers ${percent(kept.length / xs.length, 0)}, calibration error ${ece(by[l]).toFixed(2)}`, ok: wrong <= 0.15 }; })} />
            <p className="mz-soft">Raise the line until the cold climate is safe, and you will hand over nearly everything. One line does not fit three climates.</p>
          </>
        )}
      </div>
    </div>
  );
}

/** The reader's own calibration, on eight statements. */
export function Yourself({ id }: { id: string }) {
  const [saved, save] = useAnswer<Record<number, number>>(id);
  const { finish } = useBook();
  const a = saved ?? {};
  const n = Object.keys(a).length;
  const all = n === beliefs.length;
  // Below 50 means "false". 80 is stored for "true, 80% sure" and 20 for "false, 80% sure".
  const rows = beliefs.map((b, i) => ({ conf: Math.max(a[i] ?? 50, 100 - (a[i] ?? 50)) / 100, right: (a[i] ?? 50) > 50 === b.right }));
  const said = rows.reduce((s, r) => s + r.conf, 0) / rows.length;
  const was = rows.filter((r) => r.right).length / rows.length;
  const pick = (i: number, v: number) => { if (a[i] !== undefined) return; const now = { ...a, [i]: v }; save(now); if (Object.keys(now).length === beliefs.length) finish(id); };
  return (
    <div className="mz-stack">
      <ol className="mz-sort">
        {beliefs.map((b, i) => (
          <li key={b.t} data-ok={a[i] === undefined ? undefined : rows[i].right}>
            <div><strong>{b.t}</strong></div>
            <Pick quiet label={b.t} value={a[i]} onPick={(v) => pick(i, v)} options={[{ id: 5, name: "False, certain" }, { id: 25, name: "False, I think" }, { id: 75, name: "True, I think" }, { id: 95, name: "True, certain" }].map((o) => ({ ...o, tone: a[i] === o.id ? (rows[i].right ? ("good" as const) : ("bad" as const)) : undefined }))} />
            {a[i] !== undefined && <p className="mz-why"><strong>{b.right ? "True." : "False."}</strong> {b.why}</p>}
          </li>
        ))}
      </ol>
      {all ? <><Goals list={[{ name: "How sure you were", value: percent(said, 0) }, { name: "How often you were right", value: percent(was, 0) }, { name: "Your Brier score", value: brier(rows).toFixed(2), goal: "0 is perfect, 0.25 is a coin toss" }]} /><p className="mz-soft">{said - was > 0.12 ? "You are surer than you are right. So are most language models." : was - said > 0.12 ? "You know more than you admit." : "Well calibrated. That is rarer than being right."} Eight answers are far too few to judge anyone by, and by now you know why.</p></> : <p className="mz-soft">{n} of {beliefs.length} answered.</p>}
    </div>
  );
}
