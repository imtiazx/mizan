"use client";

import { useEffect } from "react";
import { tuners } from "@/lib/labs";
import { Goals, Slide, Switch } from "./bits";
import { useAnswer, useBook } from "./state";

/** A lab made of dials, results and goals. The numbers come from lib/labs.ts. */
export function Tuner({ id, lab }: { id: string; lab: string }) {
  const t = tuners[lab];
  const { finish } = useBook();
  const [saved, save] = useAnswer<Record<string, number>>(id);
  const v = { ...Object.fromEntries(t.dials.map((d) => [d.id, d.at])), ...saved };
  const out = t.run(v);
  const won = out.gauges.every((g) => g.ok !== false);
  useEffect(() => { if (won && saved) finish(id); }, [won, saved, id, finish]);
  const set = (k: string, x: number) => save({ ...v, [k]: x });
  return (
    <div className="mz-tuner">
      <div className="mz-dials">
        {t.dials.map((d) => d.kind === "switch"
          ? <Switch key={d.id} label={d.label} what={d.what} on={Boolean(v[d.id])} onChange={(x) => set(d.id, x ? 1 : 0)} />
          : <div key={d.id}><Slide label={d.label} value={v[d.id]} min={d.min!} max={d.max!} step={d.step} show={d.show?.(v[d.id])} onChange={(x) => set(d.id, x)} />{d.what && <small>{d.what}</small>}</div>)}
      </div>
      <div className="mz-output" data-won={won}>
        {out.cells && (
          <figure>
            <div className="mz-cells" data-many={out.cells.length > 100} aria-hidden="true">{out.cells.map((c, i) => <i key={i} data-t={c} />)}</div>
            {t.cellNote && <figcaption>{t.cellNote}</figcaption>}
          </figure>
        )}
        {out.bars && (
          <ul className="mz-bars">
            {out.bars.map((b) => <li key={b.name}><span>{b.name}</span><i><b data-t={b.tone} style={{ marginLeft: `${Math.min(100, (b.from ?? 0) * 100)}%`, width: `${Math.max(0.6, Math.min(100, b.v * 100))}%` }} /></i><em>{b.label}</em></li>)}
          </ul>
        )}
        <Goals list={out.gauges} />
        <p className="mz-say" aria-live="polite">{out.say}</p>
      </div>
    </div>
  );
}
