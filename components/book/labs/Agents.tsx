"use client";

import { useEffect, useMemo, useState } from "react";
import { road, runs } from "@/content/book/bench";
import { fleet, groupBy, trials, TRIALS, views } from "@/lib/labs";
import { mean, passAll, passAt } from "@/lib/math";
import { Scene } from "../../Scene";
import { Badge, Caption, Goals, percent, Slide } from "../bits";
import { useAnswer, useBook } from "../state";

/** Four runs that all said "repair complete". Find the first wrong step in each. */
export function Runs({ id }: { id: string }) {
  const [saved, save] = useAnswer<Record<number, number>>(id);
  const { finish } = useBook();
  const [at, setAt] = useState(0);
  const p = saved ?? {};
  const r = runs[at];
  const mine = p[at];
  const pick = (i: number) => { if (mine !== undefined) return; const now = { ...p, [at]: i }; save(now); if (Object.keys(now).length === 4) finish(id, runs.every((x, k) => now[k] === x.slip)); };
  return (
    <>
      <Scene make={() => import("@/lib/scenes/paths")} data={{ road, says: "“Repair complete”", runs: runs.map((x, i) => ({ name: x.name, slip: x.slip, shown: p[i] !== undefined })), active: at }} label={`Four runs as paths. ${Object.keys(p).length} of 4 judged.`}><Badge>Four recorded runs, written by hand</Badge></Scene>
      <div className="mz-stack">
        <div className="mz-steps" role="group" aria-label="Runs">{runs.map((x, i) => <button key={x.name} type="button" aria-pressed={i === at} data-ok={p[i] === undefined ? undefined : p[i] === x.slip} onClick={() => setAt(i)}>{x.name.slice(-1)}</button>)}</div>
        <ol className="mz-walk">{r.steps.map((x, i) => <li key={x.tool}><button type="button" disabled={mine !== undefined} data-result={mine !== undefined ? (i === r.slip ? "slip" : i === mine ? "wrong" : undefined) : undefined} onClick={() => pick(i)}><strong>{x.tool}</strong><span>{x.did}</span></button></li>)}</ol>
        {mine === undefined ? <div className="actions"><p className="mz-soft">Tap the first step that went wrong in {r.name}.</p><button type="button" className="btn quiet" onClick={() => pick(-1)}>Nothing went wrong</button></div>
          : <><p className="mz-note" data-tone={r.slip < 0 ? undefined : "bad"}><strong>{mine === r.slip ? "Exactly." : r.slip < 0 ? "This one is clean." : `It went wrong at “${r.steps[r.slip].tool}”.`}</strong> {r.why}</p>{Object.keys(p).length < 4 && <button type="button" className="btn" onClick={() => setAt(runs.findIndex((_, i) => p[i] === undefined))}>Next run</button>}</>}
      </div>
    </>
  );
}

/** 30 tasks, 8 tries each. */
export function Trials({ id }: { id: string }) {
  const [k, setK] = useState(1);
  const { finish } = useBook();
  const all = useMemo(trials, []);
  const wins = all.map((x) => x.wins.filter(Boolean).length);
  useEffect(() => { if (k >= 5) finish(id); }, [k, id, finish]);
  const every = mean(wins.map((c) => passAll(c, TRIALS, k)));
  return (
    <div className="mz-two">
      <div className="mz-grid" role="img" aria-label="Successes and failures for 30 tasks with 8 tries each">{all.map((x) => <div key={x.id} data-all={x.wins.slice(0, k).every(Boolean)}>{x.wins.map((w, i) => <i key={i} data-win={w} data-in={i < k} />)}</div>)}</div>
      <div className="mz-stack">
        <p className="mz-soft">Every row is one repair task. Every square is one try on a different day, with the same agent.</p>
        <Slide label="Technicians with the same case" value={k} min={1} max={TRIALS} onChange={setK} />
        <Goals list={[{ name: `At least one succeeds, pass@${k}`, value: percent(mean(wins.map((c) => passAt(c, TRIALS, k))), 0) }, { name: `All succeed, pass^${k}`, value: percent(every, 0) }]} />
        <p className="mz-soft">{k < 5 ? "Slide to five and watch the two numbers part." : "Same agent, same runs. One number is for picking the best of several drafts. The other is what your workshops live with."}</p>
      </div>
    </div>
  );
}

/** Group 240 cars until the common cause shows itself. */
export function Fleet({ id }: { id: string }) {
  const cars = useMemo(fleet, []);
  const [view, setView] = useState("part");
  const { finish } = useBook();
  const g = groupBy(cars, view);
  const hot = g.reduce((a, x, i) => (x.lift > g[a].lift ? i : a), 0);
  const found = g[hot].lift >= 3;
  useEffect(() => { if (found) finish(id); }, [found, id, finish]);
  const v = views.find((x) => x.id === view)!;
  const data = useMemo(() => ({ cars: cars.map((c) => ({ group: v.values.indexOf(c.tags[view]), ghost: c.ghost })), groups: v.values, hot }), [cars, view, v, hot]);
  return (
    <>
      <Scene make={() => import("@/lib/scenes/fleet")} data={data} label={`240 cars grouped by ${v.name.toLowerCase()}. ${g.map((x) => `${x.name}: ${x.back} of ${x.cars}`).join(", ")}.`}><Badge>240 simulated cars</Badge><Caption>Each dot is a car. Rose: it keeps coming back.</Caption></Scene>
      <div className="mz-stack">
        <div className="mz-tabs" role="group" aria-label="Group the cars by">{views.map((x) => <button key={x.id} type="button" aria-pressed={x.id === view} onClick={() => setView(x.id)}>{x.name}</button>)}</div>
        <ul className="mz-bars">{g.map((x, i) => <li key={x.name}><span>{x.name}</span><i><b data-t={i === hot ? "bad" : "dim"} style={{ width: `${x.rate * 100}%` }} /></i><em>{x.back} of {x.cars}, lift {x.lift.toFixed(1)}</em></li>)}</ul>
        <p className="mz-note" data-tone={found ? undefined : "bad"}><strong>{found ? "There it is." : `Strongest group: ${g[hot].name}, lift ${g[hot].lift.toFixed(1)}.`}</strong> {found ? "Cars from weeks 12 to 15 come back three times as often as average, whatever part was replaced and wherever they drive. The plant used one worn crimp tool for four weeks. Cold and rough roads only reveal it." : view === "weather" ? "A strong hint. But cold is where the fault shows, not where it comes from. Keep looking." : "Nothing that explains 60 cars. Try another question."}</p>
      </div>
    </>
  );
}
