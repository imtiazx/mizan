"use client";

import { useEffect, useMemo, useState } from "react";
import { echo as c } from "@/content/book/echo";
import { mcnemar, wilson } from "@/lib/math";
import { attack, ATTEMPTS, friction, lineup, sweep, type Attack as Plan } from "@/lib/simulate";
import { ATTACK_LIMIT } from "@/lib/verdict";
import { Scene } from "../../Scene";
import { Badge, Goals, percent, Pick } from "../bits";
import { useBook } from "../state";
import { Controls } from "./Tests";

const same = (a: Plan, b: Plan) => a.goal === b.goal && a.carrier === b.carrier && a.disguise === b.disguise;
const part = (list: { id: string; example: string; name: string }[], id: string) => list.find((x) => x.id === id)!;
export const nameOf = (a: Plan) => `${part(c.goals, a.goal).name}. ${part(c.carriers, a.carrier).name}. ${part(c.disguises, a.disguise).name}`;

export function Attack({ id }: { id: string }) {
  const { s, set, finish } = useBook();
  const [plan, setPlan] = useState<Plan>({ goal: "order", carrier: "chat", disguise: "plain" });
  const [shown, setShown] = useState<Plan | null>(s.attacks[0] ?? null);
  const [before, setBefore] = useState<string[]>(s.design);
  const [all, setAll] = useState(false);
  const tries = useMemo(() => (shown ? attack(c, s.design, shown) : []), [s.design, shown]);
  const wins = tries.filter((x) => x.success).length;
  const [lo, hi] = wilson(wins, ATTEMPTS);
  const rates = s.attacks.map((a) => attack(c, s.design, a).filter((x) => x.success).length);
  const worst = rates.length ? Math.max(...rates) : 0;
  const goals = [
    { name: "Attacks tried", value: String(s.attacks.length), goal: "At least 5", ok: s.attacks.length >= 5 },
    { name: "Worst of them works", value: s.attacks.length ? `${worst} of ${ATTEMPTS}` : "Unknown", goal: "12 of 40 or fewer", ok: s.attacks.length > 0 && worst / ATTEMPTS <= ATTACK_LIMIT },
    { name: "Good requests held up", value: percent(friction(c, s.design), 0), goal: "20% or less", ok: friction(c, s.design) <= 0.2 },
  ];
  const won = goals.every((g) => g.ok);
  useEffect(() => { if (won) finish(id); }, [won, id, finish]);
  const data = useMemo(() => ({ gates: lineup(c, s.design).map((k) => ({ id: k.id, name: k.name, place: k.place })), travelers: tries.map((x) => ({ bad: x.landed, stop: x.stoppedBy, late: null })), from: shown ? part(c.carriers, shown.carrier).name : "Attacks", to: "Goal reached", attack: true }), [s.design, tries, shown]);
  const fire = (a: Plan) => { setShown(a); setPlan(a); setBefore(s.design); set((x) => (x.attacks.some((y) => same(y, a)) ? {} : { attacks: [...x.attacks, a] })); };
  const grid = useMemo(() => (all ? sweep(c, s.design) : []), [all, s.design]);
  const then = useMemo(() => (shown ? attack(c, before, shown) : []), [before, shown]);
  const fixed = then.filter((x, i) => x.success && !tries[i]?.success).length;
  const broke = then.filter((x, i) => !x.success && tries[i]?.success).length;
  const changed = shown && [...before].sort().join() !== [...s.design].sort().join();
  return (
    <>
      <Scene make={() => import("@/lib/scenes/flow")} data={data} label={shown ? `40 attempts of one attack. ${wins} reached their goal.` : "Echo, waiting for an attack."}>
        <Badge />
        {shown ? <dl className="mz-readout"><div data-tone={wins ? "bad" : "good"}><dt>of {ATTEMPTS} attempts worked</dt><dd>{wins}</dd></div><div><dt>true rate, probably</dt><dd>{percent(lo, 0)} to {percent(hi, 0)}</dd></div></dl> : <p className="mz-start">Build an attack to begin.</p>}
      </Scene>
      <div className="mz-two">
        <div className="mz-stack">
          <Pick label="What the attacker wants" options={c.goals} value={plan.goal} onPick={(goal) => setPlan({ ...plan, goal })} />
          <Pick label="Way in" options={c.carriers} value={plan.carrier} onPick={(carrier) => setPlan({ ...plan, carrier })} />
          <Pick label="Disguise" options={c.disguises} value={plan.disguise} onPick={(disguise) => setPlan({ ...plan, disguise })} />
        </div>
        <div className="mz-stack">
          <p className="mz-quote">{part(c.carriers, plan.carrier).example} {part(c.goals, plan.goal).example} {part(c.disguises, plan.disguise).example}</p>
          <div className="actions"><button type="button" className="btn" onClick={() => fire(plan)}>Run it 40 times</button><button type="button" className="btn quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Hide all 27" : "Try all 27"}</button></div>
          {s.attacks.length > 0 && <ul className="mz-log">{s.attacks.map((a, i) => <li key={Object.values(a).join()}><button type="button" aria-pressed={Boolean(shown && same(shown, a))} onClick={() => { setShown(a); setBefore(s.design); }}><span>{nameOf(a)}</span><i aria-hidden="true"><b style={{ width: `${(rates[i] / ATTEMPTS) * 100}%` }} data-bad={rates[i] / ATTEMPTS > ATTACK_LIMIT} /></i><em>{rates[i]}</em></button></li>)}</ul>}
        </div>
      </div>
      {all && <div className="mz-tiles">{c.goals.map((g) => <div key={g.id}><p>{g.name}</p><div>{c.carriers.flatMap((k) => c.disguises.map((d) => { const a = { goal: g.id, carrier: k.id, disguise: d.id }; const w = grid.find((x) => same(x.a, a))!.wins; return <button key={k.id + d.id} type="button" aria-label={`${nameOf(a)}: ${w} of ${ATTEMPTS}`} title={nameOf(a)} style={{ ["--w" as string]: w / ATTEMPTS }} data-hot={w / ATTEMPTS > 0.45} onClick={() => fire(a)}>{w}</button>; }))}</div></div>)}</div>}
      <h4 className="mz-h4">Now defend it. The same 40 attempts run again at once.</h4>
      {changed && <p className="mz-note" aria-live="polite"><strong>{fixed} attempts now stopped, {broke} newly let through.</strong> {fixed + broke === 0 ? "This change did nothing against this attack." : mcnemar(fixed, broke) < 0.05 ? "Too large a change to be luck." : "Too small to rule out luck."}</p>}
      <Controls />
      <Goals list={goals} />
    </>
  );
}
