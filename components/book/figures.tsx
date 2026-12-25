"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType, type PointerEvent } from "react";
import { moments, whisper, gantt, letter, trace } from "@/content/book/pictures";
import { contact, perCase, veldt, wasted, yearly } from "@/lib/labs";
import { sound } from "@/lib/sound";
import { Scene } from "../Scene";
import { Slide } from "./bits";
import { Readout, useDial, useWide } from "./chart";
import { Chain, Coins, Cost, Sample, Tail } from "./toys";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Four moments in the life of one car. Plays by itself until someone picks a moment. */
function Night() {
  const [at, setAt] = useState(0);
  const [mine, setMine] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (mine || calm()) return;
    const t = setInterval(() => setAt((x) => (x + 1) % moments.length), 6500);
    return () => clearInterval(t);
  }, [mine]);
  const m = moments[at];
  useEffect(() => {
    setDark(false);
    if (!m.dark) return;
    let on = false;
    const t = setInterval(() => { on = !on; setDark(on); if (on) sound.string(9, 0.2); }, 1500);
    return () => clearInterval(t);
  }, [m]);
  return (
    <div className="mz-night">
      <Scene tall make={() => import("@/lib/scenes/car")} data={{ cold: m.cold, rough: m.rough, moving: m.moving, alive: !dark, look: m.wires ? "wires" : "car" }} label={`A family car made of lines. ${m.title}. ${m.text}`}>
        <p className="mz-badge">{m.when}</p>
      </Scene>
      <div className="mz-moments">{moments.map((x, i) => <button key={x.title} type="button" aria-pressed={i === at} onClick={() => { setMine(true); setAt(i); sound.string(i * 2, 0.4); }}><strong>{x.title}</strong><span>{x.text}</span></button>)}</div>
    </div>
  );
}

/** One worn pin. Set the weather and the road, or grab the pin and move it by hand. */
function Fault() {
  const [temp, setTemp] = useState(21);
  const [shake, setShake] = useState(0);
  const [months, setMonths] = useState(26);
  const [log, setLog] = useState<number[]>(() => Array(120).fill(12.4));
  const [pull, setPull] = useState<[number, number]>([0, 0]);
  const [found, setFound] = useState(false);
  const hand = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    let t = 0;
    const x = setInterval(() => {
      if (calm()) { setLog(Array.from({ length: 120 }, (_, i) => contact(temp, shake, months, i * 0.16, hand.current))); return; }
      t += 0.16;
      const v = contact(temp, shake, months, t, hand.current);
      if (v < 9 && hand.current > 0.3 && shake === 0) setFound(true);
      hand.current *= 0.9;
      setLog((l) => [...l.slice(1), v]);
    }, 60);
    return () => clearInterval(x);
  }, [temp, shake, months]);
  const grab = (e: PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = last.current = { x: e.clientX, y: e.clientY }; };
  const move = (e: PointerEvent) => {
    if (!from.current || !last.current) return;
    hand.current = Math.min(1, hand.current + Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y) / 220);
    last.current = { x: e.clientX, y: e.clientY };
    const lim = (v: number) => Math.max(-0.5, Math.min(0.5, v / 130));
    setPull([lim(e.clientX - from.current.x), -lim(e.clientY - from.current.y)]);
  };
  const drop = () => { from.current = last.current = null; setPull([0, 0]); };
  const now = log[log.length - 1];
  const deaths = log.filter((v, i) => i && v < 9 && log[i - 1] >= 9).length;
  const y = (v: number) => 150 - ((v - 4) / 9.5) * 140;
  const preset = (a: number, b: number) => { setTemp(a); setShake(b); };
  const inside = temp === 21 && shake === 0, street = temp === -4 && shake === 8;
  return (
    <div className="mz-fault">
      <div className="mz-grab" onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
        <Scene still make={() => import("@/lib/scenes/pin")} data={{ gap: now < 9 ? 1 : (12.4 - now) / 8, wear: months / 36, shake, pull }} label={`A connector pin held by two springs. ${now < 9 ? "Contact is lost." : "Contact is good."}`}><p className="mz-badge">Connector C217. Grab the pin and shake it.</p></Scene>
      </div>
      <div className="mz-fault-side">
        <div className="mz-tabs"><button type="button" aria-pressed={inside} onClick={() => preset(21, 0)}>In the workshop</button><button type="button" aria-pressed={street} onClick={() => preset(-4, 8)}>On Ines&rsquo;s street</button></div>
        <svg viewBox="0 0 400 160" role="img" aria-label={`Voltage at the control module: ${now.toFixed(1)} volts. Lost ${deaths} times in the last seconds.`}>
          <path d={`M0 ${y(9)}H400`} className="limit" /><text x="6" y={y(9) + 16}>Below 9 V the control module restarts</text>
          <polyline points={log.map((v, i) => `${(i / 119) * 400},${y(v).toFixed(1)}`).join(" ")} data-bad={deaths > 0} />
        </svg>
        <p className="mz-volt"><b data-bad={now < 9}>{now.toFixed(1)} V</b><span>{deaths ? `Dropped out ${deaths} ${deaths === 1 ? "time" : "times"} in a few seconds` : "Steady"}</span></p>
        <Slide label="Temperature" value={temp} min={-20} max={40} show={`${temp} °C`} onChange={setTemp} />
        <Slide label="Rough road" value={shake} min={0} max={10} show={shake === 0 ? "Standing still" : `${shake} of 10`} onChange={setShake} />
        <Slide label="Age of the car" value={months} min={0} max={36} show={`${months} months`} onChange={setMonths} />
      </div>
      {found && <p className="mz-note"><strong>You found it, in a warm workshop.</strong> Moving the plug by hand while watching the voltage is called a wiggle test. It takes a minute. It is what the old technician does on day 47.</p>}
    </div>
  );
}

/** How a story loses its facts from desk to desk. */
function Whisper() {
  const [at, setAt] = useState(0);
  const w = whisper[at];
  return (
    <div className="mz-whisper">
      <div className="mz-tabs" role="group" aria-label="Who is speaking">{whisper.map((x, i) => <button key={x.who} type="button" aria-pressed={i === at} onClick={() => { setAt(i); sound.string(8 - i, 0.4); }}>{x.who}</button>)}</div>
      <blockquote key={at} style={{ fontSize: `clamp(1rem, ${2.1 - at * 0.12}vw, ${1.6 - at * 0.06}rem)` }}>{w.says}</blockquote>
      <ul>{["Symptom", "Temperature", "Road", "Speed", "How often", "What changed"].map((f, i) => <li key={f} data-on={w.keeps.includes(i)}>{f}</li>)}</ul>
      <p className="mz-soft">{w.keeps.length} of 6 useful facts left. {w.note}</p>
    </div>
  );
}

/** Each dot stands for 100 returned parts. Moving over a dot tests it. */
function Returns() {
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const all = Math.round(veldt.returned / 100);
  const healthy = Math.round(wasted / 100);
  const fine = (i: number) => (i * 137) % all < healthy;
  const good = [...seen].filter(fine).length;
  const test = (e: PointerEvent) => {
    const k = document.elementFromPoint(e.clientX, e.clientY)?.getAttribute("data-k");
    if (k === null || k === undefined || seen.has(Number(k))) return;
    setSeen(new Set(seen).add(Number(k)));
    sound.string(fine(Number(k)) ? 5 : 0, 0.05);
  };
  const costs = [["The part itself", veldt.part], ["Labor", veldt.labor], ["Loan car", veldt.loaner], ["Shipping and testing", veldt.handling]] as const;
  return (
    <div className="mz-returns">
      <div>
        <div className="mz-parts" onPointerMove={test} onPointerDown={test} role="img" aria-label={`${all} dots. ${seen.size} tested, ${good} of them healthy.`}>{Array.from({ length: all }, (_, i) => <i key={i} data-k={i} data-seen={seen.has(i)} data-ok={fine(i)} />)}</div>
        <div className="mz-toolbar"><button type="button" className="btn" disabled={seen.size === all} onClick={() => setSeen(new Set(Array.from({ length: all }, (_, i) => i)))}>Test them all</button>{seen.size > 0 && <button type="button" className="mz-ghost" onClick={() => setSeen(new Set())}>Start again</button>}</div>
        <Readout list={[["Parts tested", (seen.size * 100).toLocaleString("en-US")], ["Nothing wrong with", seen.size === all ? wasted.toLocaleString("en-US") : (good * 100).toLocaleString("en-US"), "good"], ["Share", seen.size ? `${Math.round((seen.size === all ? veldt.ntf : good / seen.size) * 100)}%` : "Unknown"]]} />
      </div>
      <div>
        <p className="mz-huge"><b>${(yearly / 1e6).toFixed(1)} M</b> a year for parts that worked</p>
        <ul className="mz-bars">{costs.map(([n, v]) => <li key={n}><span>{n}</span><i><b data-t="brand" style={{ width: `${(v / perCase) * 100}%` }} /></i><em>${v}</em></li>)}</ul>
        <p className="mz-soft">${perCase} per case. The customer&rsquo;s patience is not in there.</p>
      </div>
    </div>
  );
}

/** The project plan, with the gates where somebody may say no. */
function Plan() {
  const [at, setAt] = useState(0);
  const g = gantt[at];
  return (
    <div className="mz-gantt">
      <div className="mz-months" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i}>{i === 0 ? "Month 1" : i + 1}</span>)}</div>
      {gantt.map((x, i) => (
        <button key={x.name} type="button" aria-pressed={i === at} onClick={() => { setAt(i); sound.string(i % 10, 0.4); }}>
          <span>{x.name}</span><i><b style={{ left: `${(x.from / 9) * 100}%`, width: `${(x.len / 9) * 100}%` }} />{x.gate && <u style={{ left: `${((x.from + x.len) / 9) * 100}%` }} />}</i>
        </button>
      ))}
      <div className="mz-map-note"><h4>{g.name}</h4><p>{g.what}</p><dl><div><dt>Who</dt><dd>{g.who}</dd></div>{g.gate && <div><dt>Gate</dt><dd>{g.gate}</dd></div>}<div><dt>Chapters</dt><dd>{g.ch}</dd></div></dl></div>
    </div>
  );
}

/** The same text as a person sees it, and as the model receives it. */
function Channel() {
  const [raw, setRaw] = useState(false);
  return (
    <div className="mz-channel" data-raw={raw}>
      <div className="mz-tabs"><button type="button" aria-pressed={!raw} onClick={() => setRaw(false)}>What you see</button><button type="button" aria-pressed={raw} onClick={() => setRaw(true)}>What the model gets</button></div>
      <div className="mz-letter">{letter.map((l, i) => <p key={i} data-from={l.from}>{!raw && <small>{l.from}</small>}{l.text}</p>)}</div>
      <p className="mz-soft">{raw ? "One stream of text. No colors, no senders, no frame around the orders. The model has to guess which sentence is in charge." : "Four sources, clearly different. A person knows that a line in a supplier's PDF is not an instruction from the boss."}</p>
    </div>
  );
}

/** A trace: what one answer did, step by step. */
function Trace() {
  const [at, setAt] = useState(3);
  const end = Math.max(...trace.map((x) => x.at + x.ms));
  const x = trace[at];
  return (
    <div className="mz-trace">
      {trace.map((t, i) => (
        <button key={t.name} type="button" aria-pressed={i === at} onClick={() => { setAt(i); sound.string(i % 10, 0.4); }} style={{ paddingLeft: `${t.deep * 1.1}rem` }}>
          <span>{t.name}</span><i><b data-t={t.tone} style={{ left: `${(t.at / end) * 100}%`, width: `${Math.max(1, (t.ms / end) * 100)}%` }} /></i><em>{t.ms >= 1000 ? `${(t.ms / 1000).toFixed(1)} s` : `${t.ms} ms`}</em>
        </button>
      ))}
      <div className="mz-map-note"><h4>{x.name}</h4><p>{x.what}</p><dl>{x.more.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
    </div>
  );
}

/** Repairs on one day, and the day when their truth is known. Drag the line of today. */
function Later() {
  const [day, setDay] = useState(20);
  const [box, w] = useWide();
  const cases = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ start: (i * 37) % 60, back: i % 4 === 0 ? 12 + ((i * 23) % 44) : null })).sort((a, b) => a.start - b.start), []);
  const known = cases.filter((c) => day >= c.start + (c.back ?? 60)).length;
  const open = cases.filter((c) => day >= c.start).length;
  const l = 6, H = 300, x = (d: number) => l + (d / 122) * (w - l * 2);
  const dial = useDial({ value: day, lo: 0, hi: 122, step: 1, left: l, right: l, put: setDay, label: "Today", show: `Day ${day}` });
  const flip = x(day) > w * 0.7;
  return (
    <>
      <div className="mz-chart" ref={box}>
        <svg width={w} height={H} {...dial}>
          {[0, 30, 60, 90, 120].map((d) => <g key={d}><path d={`M${x(d)} 26V${H - 24}`} className="grid" /><text x={x(d) + (d === 120 ? -4 : 4)} y={H - 8} textAnchor={d === 120 ? "end" : "start"}>{d ? d : "Day 0"}</text></g>)}
          {cases.map((c, i) => {
            const y = 34 + i * 10;
            const end = c.start + (c.back ?? 60), now = Math.max(c.start, Math.min(day, end));
            return <g key={i} className="life" opacity={day >= c.start ? 1 : 0.18}><path d={`M${x(c.start)} ${y}H${x(now)}`} /><circle cx={x(now)} cy={y} r="3.8" data-t={day >= end ? (c.back !== null ? "bad" : "good") : "wait"} /></g>;
          })}
          <g className="handle"><path d={`M${x(day)} 10V${H - 24}`} /><rect x={x(day) - 5} y={H / 2 - 17} width="10" height="34" rx="5" /><text x={x(day) + (flip ? -10 : 10)} y={18} textAnchor={flip ? "end" : "start"}>Today is day {day}</text></g>
        </svg>
      </div>
      <Readout list={[["Repairs made", open], ["Result known", known, "brand"], ["Still a maybe", open - known]]} />
    </>
  );
}

export const figures: Record<string, ComponentType> = { night: Night, fault: Fault, whisper: Whisper, returns: Returns, plan: Plan, channel: Channel, trace: Trace, later: Later, sample: Sample, coins: Coins, cost: Cost, tail: Tail, chain: Chain };
