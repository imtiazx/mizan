"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** Charts are drawn in real pixels, so text keeps its size on every screen. */
export function useWide(): [React.RefObject<HTMLDivElement | null>, number] {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useLayoutEffect(() => {
    const el = box.current!;
    const r = new ResizeObserver(() => setW(Math.max(260, el.clientWidth)));
    r.observe(el);
    setW(Math.max(260, el.clientWidth));
    return () => r.disconnect();
  }, []);
  return [box, w];
}

/** Makes a chart follow the pointer. `put` gets a value between `lo` and `hi`. */
export function useDial({ value, lo, hi, step, left, right, put, label, show }: { value: number; lo: number; hi: number; step: number; left: number; right: number; put: (v: number) => void; label: string; show: string }) {
  const on = useRef(false);
  const set = (v: number) => put(Number((Math.round(Math.max(lo, Math.min(hi, v)) / step) * step).toFixed(6)));
  const at = (e: PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); set(lo + ((e.clientX - b.left - left) / (b.width - left - right)) * (hi - lo)); };
  return {
    role: "slider", tabIndex: 0, "aria-label": label, "aria-valuemin": lo, "aria-valuemax": hi, "aria-valuenow": value, "aria-valuetext": show, className: "mz-dial",
    onPointerDown: (e: PointerEvent) => { on.current = true; e.currentTarget.setPointerCapture(e.pointerId); at(e); },
    onPointerMove: (e: PointerEvent) => { if (on.current) at(e); },
    onPointerUp: () => { on.current = false; },
    onPointerCancel: () => { on.current = false; },
    onKeyDown: (e: KeyboardEvent) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0; if (d) { e.preventDefault(); set(value + d * (e.shiftKey ? 5 : 1)); } },
  } as const;
}

/** The numbers under a chart. */
export function Readout({ list }: { list: [string, ReactNode, ("good" | "bad" | "brand")?][] }) {
  return <dl className="mz-stats">{list.map(([a, b, t]) => <div key={a} data-t={t}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>;
}

/** A bar chart that tells you about the bar under the pointer. */
export function Bars({ bars, height = 220, label, tip, mark, ticks }: { bars: { v: number; tone?: string }[]; height?: number; label: string; tip: (i: number) => string; mark?: { at: number; name: string }[]; ticks: [number, string][] }) {
  const [box, w] = useWide();
  const [over, setOver] = useState<number | null>(null);
  const top = 30, base = height - 26;
  const max = Math.max(1e-9, ...bars.map((b) => b.v));
  const bw = w / bars.length;
  return (
    <div className="mz-chart" ref={box}>
      <svg width={w} height={height} role="img" aria-label={label} onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setOver(Math.max(0, Math.min(bars.length - 1, Math.floor((e.clientX - b.left) / bw)))); }} onPointerLeave={() => setOver(null)}>
        {[0.25, 0.5, 0.75, 1].map((g) => <path key={g} d={`M0 ${base - g * (base - top)}H${w}`} className="grid" />)}
        {bars.map((b, i) => { const h = (b.v / max) * (base - top); return <rect key={i} x={i * bw + Math.min(2, bw * 0.12)} width={Math.max(1, bw - Math.min(4, bw * 0.24))} y={base - h} height={h} data-t={b.tone} data-on={over === i} rx={Math.min(3, bw / 4)} />; })}
        <path d={`M0 ${base}H${w}`} className="axis" />
        {ticks.map(([i, t]) => <text key={t} x={Math.max(2, Math.min(w - 2, (i + 0.5) * bw))} y={height - 7} textAnchor={i < bars.length * 0.05 ? "start" : i > bars.length * 0.95 ? "end" : "middle"}>{t}</text>)}
        {mark?.map((m) => <g key={m.name} className="mark"><path d={`M${(m.at + 0.5) * bw} ${top - 8}V${base}`} /><text x={(m.at + 0.5) * bw + ((m.at + 0.5) * bw > w * 0.6 ? -7 : 7)} y={top - 12} textAnchor={(m.at + 0.5) * bw > w * 0.6 ? "end" : "start"}>{m.name}</text></g>)}
      </svg>
      <p className="mz-tip" data-on={over !== null}>{over !== null ? tip(over) : "Point at a bar to read it."}</p>
    </div>
  );
}
