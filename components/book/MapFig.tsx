"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { maps } from "@/content/book/maps";
import { head, route, type Box } from "@/lib/route";
import { sound } from "@/lib/sound";
import { Rich } from "./bits";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The narrowest column that still fits two words. Below that the board scrolls. */
const COLUMN = 110;

/**
 * A diagram to play with. Point at a box to see what it is connected to, drag it anywhere
 * (the arrows follow), or let one case travel through it from start to end.
 */
export function MapFig({ id }: { id: string }) {
  const m = maps[id];
  const [at, setAt] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const [play, setPlay] = useState(false);
  const [wide, setWide] = useState(0);
  const [moved, setMoved] = useState<Record<number, [number, number]>>({});
  const scroll = useRef<HTMLDivElement>(null);
  const held = useRef<{ i: number; x: number; y: number; from: [number, number]; far: number } | null>(null);
  const [holding, setHolding] = useState(-1);
  const packet = useRef<SVGCircleElement>(null);
  const lines = useRef<(SVGPathElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = scroll.current!;
    const size = new ResizeObserver(() => setWide(el.clientWidth));
    size.observe(el);
    setWide(el.clientWidth);
    return () => size.disconnect();
  }, []);

  const cols = Math.max(...m.nodes.map((n) => n.x)) + 1;
  const rows = Math.max(...m.nodes.map((n) => n.y)) + 1;
  const W = Math.max(wide, cols * COLUMN + (m.lanes ? 12 : 0));
  const top = m.lanes ? 0 : 14;
  const rh = m.lanes ? 112 : 106;
  const H = rows * rh + top * 2;
  const cw = W / cols;
  const bw = Math.min(172, cw - 24), bh = 54;
  const boxes: Box[] = useMemo(() => m.nodes.map((n, i) => {
    const [dx, dy] = moved[i] ?? [0, 0];
    return { x: Math.round((n.x + 0.5) * cw - bw / 2) + dx, y: Math.round(top + (n.y + 0.5) * rh - bh / 2 + (m.lanes ? 8 : 0)) + dy, w: bw, h: bh };
  }), [m, cw, bw, rh, top, moved]);
  const edges = useMemo(() => { const at = new Map(m.nodes.map((n, i) => [n.id, i])); return m.edges.map(([a, b]): [number, number] => [at.get(a)!, at.get(b)!]); }, [m]);
  const ways = useMemo(() => route(boxes, edges, m.lanes?.map((_, i) => i * rh)), [boxes, edges, m, rh]);

  const show = over ?? at;
  const linked = new Set(edges.flatMap(([a, b]) => (a === show || b === show ? [a, b] : [])));
  const n = m.nodes[at];
  const pick = (i: number) => { setPlay(false); setAt(i); sound.string(i % 10, 0.5); };

  // One case travels along the arrows, box by box, in the order of the story.
  useEffect(() => {
    if (!play) return;
    if (at >= m.nodes.length - 1) { const t = setTimeout(() => setPlay(false), 2200); return () => clearTimeout(t); }
    const e = edges.findIndex(([a, b]) => a === at && b === at + 1);
    let raf = 0;
    const wait = setTimeout(() => {
      const line = lines.current[e];
      const next = () => { setAt(at + 1); sound.string((at + 1) % 10, 0.4); };
      if (!line || calm()) return next();
      const len = line.getTotalLength();
      const t0 = performance.now();
      const go = (now: number) => {
        const t = Math.min(1, (now - t0) / Math.max(420, len * 3.2));
        const p = line.getPointAtLength(len * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
        packet.current?.setAttribute("cx", String(p.x));
        packet.current?.setAttribute("cy", String(p.y));
        packet.current?.setAttribute("opacity", "1");
        if (t < 1) raf = requestAnimationFrame(go);
        else { packet.current?.setAttribute("opacity", "0"); next(); }
      };
      raf = requestAnimationFrame(go);
    }, 1700);
    return () => { clearTimeout(wait); cancelAnimationFrame(raf); packet.current?.setAttribute("opacity", "0"); };
  }, [play, at, edges, m]);

  // On a phone the board is wider than the screen, so the chosen box comes into view.
  useEffect(() => {
    const el = scroll.current!;
    if (el.scrollWidth > el.clientWidth + 2) el.scrollTo({ left: boxes[at].x + bw / 2 - el.clientWidth / 2, behavior: calm() ? "auto" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  const grab = (e: PointerEvent, i: number) => {
    if (e.pointerType === "touch" || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = { i, x: e.clientX, y: e.clientY, from: moved[i] ?? [0, 0], far: 0 };
  };
  const drag = (e: PointerEvent) => {
    const h = held.current;
    if (!h) return;
    const dx = e.clientX - h.x, dy = e.clientY - h.y;
    h.far = Math.max(h.far, Math.hypot(dx, dy));
    if (h.far < 4) return;
    setHolding(h.i);
    const b = boxes[h.i], was = moved[h.i] ?? [0, 0];
    const homeX = b.x - was[0], homeY = b.y - was[1];
    setMoved((x) => ({ ...x, [h.i]: [Math.max(4 - homeX, Math.min(W - bw - 4 - homeX, h.from[0] + dx)), Math.max(4 - homeY, Math.min(H - bh - 4 - homeY, h.from[1] + dy))] }));
  };
  const drop = (i: number) => {
    const h = held.current;
    held.current = null;
    setHolding(-1);
    if (h && h.far >= 4) { setPlay(false); setAt(i); sound.string(i % 10, 0.2); }
  };

  return (
    <div className="mz-map">
      <div className="mz-map-scroll" ref={scroll}>
        <div className="mz-map-board" style={{ width: W, height: H }} data-over={over !== null}>
          {m.lanes?.map((l, i) => <p key={l} className="mz-lane" style={{ top: i * rh, height: rh }}><span>{l}</span></p>)}
          <svg width={W} height={H} aria-hidden="true">
            {ways.map((w, e) => {
              const [a, b] = edges[e];
              const on = a === show || b === show;
              return <g key={e} data-on={on} data-t={m.edges[e][2]}><path ref={(el) => { lines.current[e] = el; }} d={w.d} /><path d={head(w)} className="tip" /></g>;
            })}
            <circle ref={packet} r="5.5" opacity="0" className="packet" />
          </svg>
          {m.nodes.map((x, i) => (
            <button key={x.id} type="button" data-t={x.tone} data-held={i === holding} data-linked={linked.has(i)} aria-pressed={i === at}
              style={{ width: bw, height: bh, transform: `translate(${boxes[i].x}px, ${boxes[i].y}px)` }}
              onPointerDown={(e) => grab(e, i)} onPointerMove={drag} onPointerUp={() => drop(i)} onPointerCancel={() => drop(i)}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") { setOver(i); sound.string(i % 10, 0.05); } }} onPointerLeave={() => setOver(null)}
              onClick={() => pick(i)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="mz-toolbar">
        <button type="button" className="btn" onClick={() => { if (!play && at >= m.nodes.length - 1) setAt(0); setPlay(!play); }}>{play ? "Pause" : "Follow one case"}</button>
        <button type="button" className="mz-ghost" disabled={at === 0} onClick={() => pick(at - 1)}>Back</button>
        <button type="button" className="mz-ghost" disabled={at === m.nodes.length - 1} onClick={() => pick(at + 1)}>Next</button>
        {Object.keys(moved).length > 0 ? <button type="button" className="mz-ghost" onClick={() => setMoved({})}>Tidy up</button> : <p className="mz-soft mz-mouse">Drag any box. The arrows follow.</p>}
      </div>
      <div className="mz-map-note" aria-live="polite">
        <h4>{n.name}<small>{at + 1} of {m.nodes.length}</small></h4>
        <p><Rich t={n.what} /></p>
        {n.more && <dl>{n.more.map(([a, b]) => <div key={a}><dt>{a}</dt><dd><Rich t={b} /></dd></div>)}</dl>}
      </div>
    </div>
  );
}
