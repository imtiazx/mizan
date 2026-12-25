"use client";

import { useEffect, useMemo } from "react";
import { incident } from "@/content/book/bench";
import { echo as c } from "@/content/book/echo";
import { aftermath, DAYS, REVIEWED } from "@/lib/simulate";
import { sound } from "@/lib/sound";
import { Goals, Pick } from "../bits";
import { useAnswer, useBook } from "../state";

/** One bad day, one decision at a time. */
export function Incident({ id }: { id: string }) {
  const [saved, save] = useAnswer<number[]>(id);
  const { finish } = useBook();
  const a = saved ?? [];
  const over = a.length === incident.length;
  const min = a.reduce((s, x, i) => s + incident[i].options[x].min, 0);
  const out = a.reduce((s, x, i) => s + incident[i].options[x].out, 0);
  const pick = (i: number, x: number) => { if (i !== a.length) return; const now = [...a, x]; save(now); if (incident[i].options[x].good) sound.tap(); else sound.wrong(); if (now.length === incident.length) finish(id, now.every((q, k) => incident[k].options[q].good)); };
  return (
    <div className="mz-incident">
      <div className="mz-clock" data-bad={out > 6}><p><b>{min}</b> minutes spent</p><p><b>{out}</b> wrong repairs ordered</p></div>
      <ol>
        {incident.slice(0, a.length + 1).map((x, i) => (
          <li key={x.t} data-past={i < a.length}>
            <time>{x.t}</time>
            <div>
              <p className="mz-big">{x.say}</p>
              <div className="mz-options">{x.options.map((o, k) => (i < a.length && a[i] !== k ? null : <button key={o.t} type="button" disabled={i < a.length} data-result={i < a.length ? (o.good ? "good" : "bad") : undefined} onClick={() => pick(i, k)}><strong>{o.t}</strong>{i < a.length && <span>{o.next}</span>}</button>))}</div>
            </div>
          </li>
        ))}
      </ol>
      {over && <><p className="mz-note" data-tone={out > 6 ? "bad" : undefined}><strong>{out <= 3 ? "Calm hands." : out <= 10 ? "It is over, and it was expensive." : "A long day for many people."}</strong> The best path takes 59 minutes and lets one wrong repair through. The pattern to remember: stop the harm, tell people, find the cause, fix the cause, learn.</p><button type="button" className="mz-link" onClick={() => save([])}>Live through it again</button></>}
    </div>
  );
}

/** Ninety days after launch, seen through one monitor. */
export function Watch({ id }: { id: string }) {
  const { s, set, finish } = useBook();
  const [saved, save] = useAnswer<string[]>(id);
  const tried = saved ?? [];
  const mon = s.monitor;
  const a = useMemo(() => (mon ? aftermath(c, s.design, [mon]) : null), [mon, s.design]);
  useEffect(() => { if (tried.length >= 2) finish(id); }, [tried.length, id, finish]);
  const pick = (m: string) => { set({ monitor: m }); if (!tried.includes(m)) save([...tried, m]); };
  const W = 900, H = 240;
  const w = a?.watches[0];
  const m = c.monitors.find((q) => q.id === mon);
  const none = m?.watch === "none";
  const top = w ? Math.max(0.12, w.line * 1.25, ...w.daily) * 1.08 : 1;
  const x = (d: number) => (d / (DAYS - 1)) * W;
  const y = (r: number) => H - (r / top) * H;
  return (
    <>
      <Pick label="You can pay people to check one thing. Which one?" options={c.monitors} value={mon} onPick={pick} />
      {a && w && m && (
        <>
          <figure className="mz-days">
            <svg viewBox={`-6 -14 ${W + 12} ${H + 44}`} role="img" aria-label={a.caught === null ? "The alarm never rang in ninety days." : `The alarm rang on day ${a.caught}.`}>
              <rect x={x(c.drift.day)} y={-14} width={W - x(c.drift.day)} height={H + 14} className="after" />
              {!none && <line x1={0} x2={W} y1={y(w.line)} y2={y(w.line)} className="line" />}
              <line x1={0} x2={W} y1={H} y2={H} className="base" />
              {w.daily.map((r, d) => <circle key={d} cx={x(d)} cy={none ? H * 0.5 + Math.sin(d * 1.7) * 9 : y(r)} r={d === w.alarm ? 9 : 4} data-t={d === w.alarm ? "alarm" : !none && r > w.line ? "over" : "ok"} />)}
              <text x={x(c.drift.day) + 10} y={6}>Day {c.drift.day}: something changes</text>
              {!none && <text x={4} y={y(w.line) - 8}>Alarm line</text>}
              <text x={0} y={H + 24}>Launch</text><text x={W} y={H + 24} textAnchor="end">Day 90</text>
            </svg>
            <figcaption>{none ? "A calm, useless line." : `Each dot is one day: the share of failures among ${REVIEWED} checked answers. The alarm needs two days in a row above the line.`}</figcaption>
          </figure>
          <p>{c.drift.story}{s.design.includes(c.drift.breaks) && " That quietly switches off one of your controls."}</p>
          <p className="mz-note" data-tone={a.caught === null || a.hurt > 100 ? "bad" : undefined}><strong>{a.caught === null ? `The alarm never rang. About ${a.hurt} wrong answers reached people.` : `The alarm rang on day ${a.caught - c.drift.day + 1}. About ${a.hurt} wrong answers got out first.`}</strong> {m.why}</p>
          {tried.length < 2 && <p className="mz-soft">Now try a second one and compare.</p>}
        </>
      )}
    </>
  );
}
