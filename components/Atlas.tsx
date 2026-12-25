"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { pillars } from "@/content";
import { chapters } from "@/content/book";
import { families, metrics, systems, worries, type Family, type Metric, type System, type Worry } from "@/content/metrics";
import { Scene } from "./Scene";


function Detail({ m }: { m: Metric }) {
  const [dials, setDials] = useState(() => Object.fromEntries(m.dials.map((x) => [x.id, x.at])));
  const out = m.work(dials);
  const lit = Math.round(out.fill * 100);
  const [ch, pg] = (m.seen ?? "").split("-").map(Number);
  const seen = chapters[ch - 1]?.pages[pg - 1];
  return (
    <article className="mz-metric" aria-live="off">
      <header>
        <p className="mz-soft">{families[m.family]}. {m.better === "neither" ? "Neither high nor low is good by itself" : `${m.better === "higher" ? "Higher" : "Lower"} is better`}. {pillars[m.pillar].name}.</p>
        <h2>{m.name}</h2>
        <p className="mz-big">{m.asks}</p>
      </header>
      <div className="mz-try">
        <div>
          <div className="mz-formula" dangerouslySetInnerHTML={{ __html: m.formula }} />
          {m.dials.map((d) => (
            <label key={d.id} className="mz-slide"><span>{d.label}</span><output>{dials[d.id]}</output><input type="range" min={d.min} max={d.max} step={d.step} value={dials[d.id]} onChange={(e) => setDials({ ...dials, [d.id]: Number(e.target.value) })} /></label>
          ))}
        </div>
        <div className="mz-answer">
          <p aria-live="polite"><b>{out.value}</b><span>{out.sum}</span></p>
          <div className="mz-dots" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => <i key={i} data-on={i < lit} />)}</div>
        </div>
      </div>
      <dl>
        <div><dt>Use it</dt><dd>{m.use}</dd></div>
        <div data-tone="bad"><dt>How it fools you</dt><dd>{m.fools}</dd></div>
        {seen && <div><dt>See it at work</dt><dd><Link className="text-link" href={`/automotive#${m.seen}`}>Chapter {ch}: {seen.t}</Link></dd></div>}
      </dl>
    </article>
  );
}

export function Atlas() {
  const [system, setSystem] = useState<System | null>(null);
  const [worry, setWorry] = useState<Worry | null>(null);
  const [active, setActive] = useState("faithfulness");
  useEffect(() => {
    const read = () => metrics.some((m) => m.id === location.hash.slice(1)) && setActive(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const fits = (m: Metric) => (!system || m.systems.includes(system)) && (!worry || m.worries.includes(worry));
  const found = metrics.filter(fits);
  const data = useMemo(() => ({ stars: metrics.map((m) => ({ id: m.id, name: m.name, family: families[m.family], lit: fits(m) })), families: Object.values(families) as string[], active }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [system, worry, active]);
  const choose = (id: string) => {
    setActive(id);
    try {
      history.replaceState(null, "", `#${id}`);
    } catch {}
  };
  const m = metrics.find((x) => x.id === active)!;
  return (
    <div className="wrap mz mz-atlas">
      <div className="mz-finder">
        <div>
          <h2 className="mz-h3">What are you testing?</h2>
          <div className="mz-tabs">{(Object.keys(systems) as System[]).map((s) => <button key={s} type="button" aria-pressed={system === s} onClick={() => setSystem(system === s ? null : s)}>{systems[s]}</button>)}</div>
        </div>
        <div>
          <h2 className="mz-h3">What worries you?</h2>
          <div className="mz-tabs">{(Object.keys(worries) as Worry[]).map((s) => <button key={s} type="button" aria-pressed={worry === s} onClick={() => setWorry(worry === s ? null : s)}>{worries[s]}</button>)}</div>
        </div>
      </div>
      <Scene make={() => import("@/lib/scenes/sky")} data={data} onTap={(id) => choose(String(id))} label={`${metrics.length} metrics as stars. ${found.length} fit your choice.`}>
        <p className="mz-caption">{system || worry ? `${found.length} ${found.length === 1 ? "metric fits" : "metrics fit"}. Tap a star.` : "Every star is a metric. Choose above, or tap one."}</p>
      </Scene>
      <div className="mz-shelf">
        {(Object.keys(families) as Family[]).map((f) => {
          const list = found.filter((x) => x.family === f);
          return list.length > 0 && (
            <div key={f}><h3>{families[f]}</h3><ul>{list.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === active} onClick={() => choose(x.id)}>{x.name}</button></li>)}</ul></div>
          );
        })}
        {!found.length && <p className="mz-soft">No metric fits both. Drop one of the two choices.</p>}
      </div>
      <Detail key={m.id} m={m} />
    </div>
  );
}
