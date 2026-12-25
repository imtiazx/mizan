"use client";

import { useEffect, useState } from "react";
import { Scene } from "./Scene";

const cold = { cold: true, rough: true, moving: true, look: "car" as const };

/** Ines's car on its street. Every few seconds the lights go out. */
export function CarWindow() {
  const [alive, setAlive] = useState(true);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let off: ReturnType<typeof setTimeout>;
    const t = setInterval(() => { setAlive(false); off = setTimeout(() => setAlive(true), 1400); }, 6000);
    return () => { clearInterval(t); clearTimeout(off); };
  }, []);
  return <Scene make={() => import("@/lib/scenes/car")} data={{ ...cold, alive }} label="A car made of light drives over a rough, cold street. Now and then it goes dark." />;
}
