"use client";

import { useEffect, useMemo, useState } from "react";
import { evidence, mizan } from "@/content";
import { Scene } from "./Scene";

/** The opening: a good demo is heavy. Evidence is heavier. Plays by itself, and can be played with. */
export function Balance() {
  const [on, setOn] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched || on.length === evidence.length) return;
    const t = setTimeout(() => setOn(evidence.slice(0, on.length + 1)), on.length ? 1100 : 2600);
    return () => clearTimeout(t);
  }, [on, touched]);
  const weights = useMemo(() => [
    { id: "demo", name: mizan.demo, mass: 8, side: "left" as const, kind: "demo" as const },
    ...evidence.filter((s) => on.includes(s)).map((s) => ({ id: s, name: "", mass: 2.4, side: "right" as const, kind: "good" as const })),
  ], [on]);
  const tip = on.length * 2.4 - 8;
  return (
    <div className="mz-hero">
      <Scene tall make={() => import("@/lib/scenes/scale")} data={{ weights }} label="A balance scale. A single good demo weighs down one side until enough evidence lies on the other." />
      <div className="mz-hero-foot">
        <p aria-live="polite">{tip < -1 ? "A good demo is heavy." : tip < 2 ? "It starts to move." : "Evidence is heavier."}</p>
        <div className="mz-tabs" role="group" aria-label="Pieces of evidence. Each adds a weight.">
          {evidence.map((s) => <button key={s} type="button" aria-pressed={on.includes(s)} onClick={() => { setTouched(true); setOn((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s])); }}>{s}</button>)}
        </div>
      </div>
    </div>
  );
}
