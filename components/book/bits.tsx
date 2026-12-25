"use client";

import { Fragment, useId, type ReactNode } from "react";
import { sources } from "@/content/book/sources";

/** Turns **bold** and source marks like [jd] into real elements. */
export function Rich({ t }: { t: string }) {
  return (
    <>
      {t.split(/(\*\*[^*]+\*\*|\[[a-z]+\])/g).map((x, i) => {
        if (x.startsWith("**")) return <strong key={i}>{x.slice(2, -2)}</strong>;
        const s = /^\[[a-z]+\]$/.test(x) ? sources[x.slice(1, -1)] : undefined;
        if (s) return <a key={i} className="mz-src" href={s.url} target="_blank" rel="noopener" title={s.title}>{s.by}</a>;
        return <Fragment key={i}>{x}</Fragment>;
      })}
    </>
  );
}

/** Pick one of a few. Arrow keys work, because underneath these are radio buttons. */
export function Pick<X extends string | number>({ label, options, value, onPick, quiet }: {
  label: string;
  options: { id: X; name: string; tone?: "good" | "bad" }[];
  value: X | null | undefined;
  onPick: (id: X) => void;
  quiet?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="mz-pick">
      <legend className={quiet ? "sr" : undefined}>{label}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id} data-tone={o.tone}>
            <input type="radio" name={name} checked={value === o.id} onChange={() => onPick(o.id)} />
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Slide({ label, value, min, max, step = 1, show, onChange }: { label: string; value: number; min: number; max: number; step?: number; show?: string; onChange: (v: number) => void }) {
  return (
    <label className="mz-slide"><span>{label}</span><output>{show ?? value}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
export function Switch({ label, what, on, onChange }: { label: string; what?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mz-switch"><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} /><i aria-hidden="true" /><span>{label}{what && <small>{what}</small>}</span></label>
  );
}
export const percent = (x: number, digits = x > 0 && x < 0.1 ? 1 : 0) => `${(x * 100).toFixed(digits)}%`;
export const Badge = ({ children = "Simulated" }: { children?: ReactNode }) => <p className="mz-badge">{children}</p>;
export const Caption = ({ children }: { children: ReactNode }) => <p className="mz-caption">{children}</p>;
/** Shows whether a lab's goals are reached. */
export function Goals({ list }: { list: { name: string; value: string; goal?: string; ok?: boolean }[] }) {
  return (
    <dl className="mz-goals">
      {list.map((g) => (
        <div key={g.name} data-ok={g.ok}>
          <dt>{g.name}</dt><dd>{g.value}</dd>
          {g.goal && <dd className="mz-goal">{g.ok === undefined ? "" : g.ok ? "Reached: " : "Goal: "}{g.goal}</dd>}
        </div>
      ))}
    </dl>
  );
}
