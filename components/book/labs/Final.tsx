"use client";

import { useMemo, useState } from "react";
import { chapters } from "@/content/book";
import { echo } from "@/content/book/echo";
import { mizan } from "@/content";
import { perCase, veldt } from "@/lib/labs";
import { evaluate, lineup, residual } from "@/lib/simulate";
import type { Release } from "@/lib/types";
import { advise, pieces } from "@/lib/verdict";
import { Scene } from "../../Scene";
import { Goals, percent, Slide } from "../bits";
import { report } from "../report";
import { allNotes } from "../Notebook";
import { useAnswer, useBook } from "../state";
import { useView } from "../view";

const choices: { id: Release; name: string; line: string }[] = [
  { id: "ship", name: "Roll it out", line: "All 340 workshops." },
  { id: "pilot", name: "Start small", line: "Twelve workshops, close supervision, a way back." },
  { id: "hold", name: "Not yet", line: "Back to the design." },
];
const rank = { hold: 0, pilot: 1, ship: 2 };

/** All evidence and all doubts on one scale. */
export function Weigh({ id }: { id: string }) {
  const { s, set, finish } = useBook();
  const score = useMemo(() => evaluate(echo, s.design, s.alloc), [s.design, s.alloc]);
  const list = useMemo(() => pieces(s, score), [s, score]);
  const good = list.filter((p) => p.good), bad = list.filter((p) => !p.good);
  const weights = useMemo(() => [{ id: "demo", name: mizan.demo, mass: 2.5, side: "left" as const, kind: "demo" as const }, ...list.map((p) => ({ id: p.id, name: p.name, mass: p.mass, side: p.good ? ("right" as const) : ("left" as const), kind: p.good ? ("good" as const) : ("bad" as const) }))], [list]);
  const say = advise(s, score);
  const name = (r: Release) => choices.find((x) => x.id === r)!.name.toLowerCase();
  return (
    <>
      <div className="mz-two">
        <Scene tall make={() => import("@/lib/scenes/scale")} data={{ weights, names: ["Doubt", "Evidence"] as [string, string] }} label={`A balance scale with ${good.length} pieces of evidence and ${bad.length} open doubts.`} />
        <div className="mz-ledger">
          <h4>Doubt</h4>
          <ul><li data-kind="demo">{mizan.demo}</li>{bad.map((p) => <li key={p.id} data-kind="bad"><a href={`#${p.page}`}>{p.name}<small>Chapter {p.page.split("-")[0]}</small></a></li>)}</ul>
          <h4>Evidence</h4>
          <ul>{good.map((p) => <li key={p.id} data-kind="good">{p.name}</li>)}{!good.length && <li>Nothing yet.</li>}</ul>
        </div>
      </div>
      <div className="mz-sign"><div role="group" aria-label="Your decision">{choices.map((x) => <button key={x.id} type="button" aria-pressed={s.release === x.id} onClick={() => { set({ release: x.id }); finish(id, x.id === say.release); }}><strong>{x.name}</strong><span>{x.line}</span></button>)}</div>
        {s.release && <p className="mz-note" aria-live="polite"><strong>{s.release === say.release ? "I would sign the same." : rank[s.release] > rank[say.release] ? `Braver than your evidence. I would say: ${name(say.release)}.` : `More careful than your evidence asks for. I would say: ${name(say.release)}.`}</strong> {say.why}</p>}</div>
    </>
  );
}

/** As-is against to-be, computed from the reader's own design. */
export function Compare({ id }: { id: string }) {
  const { s, finish } = useBook();
  const [use, setUse] = useState(50);
  const [seen, see] = useAnswer<boolean>(id);
  const { notes } = useView();
  const [copied, setCopied] = useState(false);
  const fail = echo.slices.reduce((a, x) => a + x.share * residual(echo, s.design, x.id), 0);
  // What Echo can win shrinks with its own failure rate. A fully reliable Echo avoids 45% of the waste where it is used.
  const cut = 0.45 * Math.max(0, 1 - fail / 0.13);
  const u = use / 100;
  const ntf = veldt.ntf * (1 - u * cut);
  const repeat = veldt.repeat * (1 - u * cut * 0.9);
  const days = veldt.days * (1 - u * cut * 0.7);
  const saved = veldt.returned * (veldt.ntf - ntf) * perCase;
  const run = veldt.visits * u * 1.4 + 620000;
  const rows = [
    { name: "Healthy parts among returns", a: veldt.ntf, b: ntf, show: (x: number) => percent(x, 0) },
    { name: "Cars back within 30 days", a: veldt.repeat, b: repeat, show: (x: number) => percent(x, 0) },
    { name: "Days until really fixed", a: veldt.days / 12, b: days / 12, show: (x: number) => (x * 12).toFixed(1) },
  ];
  const copy = async () => { try { await navigator.clipboard.writeText(report(s, allNotes(notes))); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch {} };
  return (
    <>
      <div className="mz-before">
        {rows.map((r) => <div key={r.name}><h4>{r.name}</h4><p><span>Today</span><i><b data-t="dim" style={{ width: percent(r.a, 1) }} /></i><em>{r.show(r.a)}</em></p><p><span>With Echo</span><i><b data-t="good" style={{ width: percent(r.b, 1) }} /></i><em>{r.show(r.b)}</em></p></div>)}
      </div>
      <div className="mz-two">
        <div className="mz-stack">
          <Slide label="Workshops that really use it" value={use} min={0} max={100} step={5} show={`${use}%`} onChange={(v) => { setUse(v); if (!seen) see(true); finish(id); }} />
          <p className="mz-soft">Echo here is <strong>your</strong> Echo, with the {s.design.length} controls you chose: {s.design.length ? lineup(echo, s.design).map((k) => k.name.toLowerCase()).join(", ") : "none"}. It still fails in {percent(fail)} of cases.</p>
        </div>
        <Goals list={[{ name: "Saved per year", value: `$${(saved / 1e6).toFixed(1)} M` }, { name: "Cost to run per year", value: `$${(run / 1e6).toFixed(1)} M`, goal: "models, people who check, support" }, { name: "Left over", value: `${saved < run ? "-" : ""}$${(Math.abs(saved - run) / 1e6).toFixed(1)} M` }]} />
      </div>
      <div className="actions"><button type="button" className="btn" onClick={copy}>{copied ? "Copied" : "Copy my project report"}</button><p className="mz-soft">Your decisions, results, open doubts and notes as plain text, across {chapters.length} chapters.</p></div>
    </>
  );
}
