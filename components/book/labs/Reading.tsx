"use client";

import { useEffect, useMemo, useState } from "react";
import { claims, labelNames, missing, story } from "@/content/book/bench";
import { confusion, kappa } from "@/lib/math";
import { judged } from "@/lib/labs";
import { Scene } from "../../Scene";
import { Badge, Caption, Goals, percent, Pick } from "../bits";
import { useAnswer, useBook } from "../state";

/** Tie each sentence of a summary to the customer's own words, then find what is missing. */
export function Claims({ id }: { id: string }) {
  const [saved, save] = useAnswer<{ l: Record<number, number>; lost?: number }>(id);
  const { finish } = useBook();
  const l = saved?.l ?? {};
  const [at, setAt] = useState(0);
  const n = Object.keys(l).length;
  const all = n === claims.length;
  const c = claims[at];
  const got = l[at];
  const label = (x: number) => { if (got === undefined) save({ ...saved, l: { ...l, [at]: x } }); };
  const links = useMemo(() => claims.map((x, i) => ({ from: x.from ?? null, state: l[i] === undefined ? ("open" as const) : x.truth === 0 ? ("ok" as const) : x.truth === 1 ? ("bad" as const) : ("loose" as const) })), [l]);
  const right = claims.filter((x, i) => l[i] === x.truth).length;
  const lost = saved?.lost;
  return (
    <>
      <div className="mz-two">
        <Scene make={() => import("@/lib/scenes/threads")} data={{ lines: story.length, links, active: got === undefined ? at : null, missing: lost !== undefined ? missing.line : null, heads: ["What Ines said", "What the AI wrote"] }} label="Eight lines on the left, eight claims on the right. A supported claim is tied to its line by a thread." />
        <div className="mz-stack">
          <div className="mz-steps" role="group" aria-label="Claims">{claims.map((x, i) => <button key={x.t} type="button" aria-label={`Claim ${i + 1}`} aria-pressed={i === at} data-ok={l[i] === undefined ? undefined : l[i] === x.truth} onClick={() => setAt(i)}>{i + 1}</button>)}</div>
          <p className="mz-big">{c.t}</p>
          <Pick label="Did Ines say this?" options={labelNames.map((name, i) => ({ id: i, name, tone: got !== undefined ? (i === c.truth ? ("good" as const) : i === got ? ("bad" as const) : undefined) : undefined }))} value={got} onPick={label} />
          {got !== undefined && <p className="mz-note" data-tone={c.truth ? "bad" : undefined}><strong>{labelNames[c.truth]}.</strong> {c.why}</p>}
          {got !== undefined && !all && <button type="button" className="btn" onClick={() => setAt(claims.findIndex((_, i) => l[i] === undefined))}>Next claim</button>}
        </div>
      </div>
      <div className="mz-two mz-paper">
        <ol>{story.map((x, i) => <li key={x} data-lit={got !== undefined && c.from === i} data-lost={lost !== undefined && i === missing.line}>{x}</li>)}</ol>
        <div className="mz-stack">
          {!all ? <p className="mz-soft">{n} of {claims.length} checked. Compare every claim with these eight lines, word by word.</p> : (
            <>
              <p><strong>You and the engineer agree on {right} of {claims.length}.</strong> Five of eight claims are supported, so faithfulness is 5 / 8 = 63%. One last thing: which line did the summary forget completely?</p>
              <Pick quiet label="Forgotten line" options={story.map((_, i) => ({ id: i, name: `Line ${i + 1}`, tone: lost !== undefined ? (i === missing.line ? ("good" as const) : i === lost ? ("bad" as const) : undefined) : undefined }))} value={lost} onPick={(i) => { if (lost === undefined) { save({ ...saved!, lost: i }); finish(id, i === missing.line); } }} />
              {lost !== undefined && <p className="mz-note" data-tone="bad"><strong>Line {missing.line + 1}.</strong> {missing.why}</p>}
            </>
          )}
        </div>
      </div>
    </>
  );
}

/** Judge the judge: agreement, luck and kappa on 240 claims. */
export function Judge({ id }: { id: string }) {
  const [strict, setStrict] = useState(false);
  const { finish } = useBook();
  const m = useMemo(() => confusion(judged().map((x) => [x.person, strict ? x.strict : x.judge]), 3), [strict]);
  const k = kappa(m);
  const wrong = [...m[1], ...m[2]].reduce((a, b) => a + b, 0);
  const waved = m[1][0] + m[2][0];
  useEffect(() => { if (strict) finish(id); }, [strict, id, finish]);
  const data = useMemo(() => ({
    rows: ["Supported", "Contradicted", "Not said"], cols: ["Judge: fine", "Judge: contradicted", "Judge: not said"], tall: 1.9,
    cells: m.map((r, i) => { const n = r.reduce((a, b) => a + b, 0); return r.map((x, q) => ({ solid: x / n, tone: i === q ? ("good" as const) : i > 0 && q === 0 ? ("bad" as const) : ("dim" as const), label: x ? String(x) : "" })); }),
  }), [m]);
  return (
    <div className="mz-two">
      <Scene make={() => import("@/lib/scenes/bars")} data={data} label={`Engineers against the AI judge. Agreement ${percent(k.agree, 0)}, kappa ${k.kappa.toFixed(2)}.`}><Badge>240 simulated judgements</Badge><Caption>Rows: what engineers said. Red: wrong claims the judge approved.</Caption></Scene>
      <div className="mz-stack">
        <Pick label="Instructions for the judge" options={[{ id: 0, name: "Is this summary good?" }, { id: 1, name: "Find the line that proves it, or reject it" }]} value={strict ? 1 : 0} onPick={(x) => setStrict(x === 1)} />
        <Goals list={[{ name: "Agrees with engineers", value: percent(k.agree, 0) }, { name: "Luck alone would give", value: percent(k.luck, 0) }, { name: "Cohen's kappa", value: k.kappa.toFixed(2) }, { name: "Wrong claims it approved", value: `${waved} of ${wrong}` }]} />
        <p className="mz-soft">{strict ? "Same model, one better sentence. It now has to show its proof, and most of the errors it used to approve are caught." : "Agreement looks fine. Now look at the red columns. Then change the instructions."}</p>
      </div>
    </div>
  );
}
