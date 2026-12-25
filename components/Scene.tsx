"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { hasGPU } from "@/lib/gpu";
import { sound } from "@/lib/sound";
import type { Maker } from "@/lib/scenes/kit";

/**
 * A window onto one 3D scene. Give it a scene file and the data it should show.
 * three.js downloads only when the window is close to the screen.
 */
export function Scene<P>({ make, data, label, onTap, children, tall, still }: {
  make: () => Promise<{ default: Maker<P> }>;
  data: P;
  /** Read aloud in place of the picture. */
  label: string;
  onTap?: (hit: unknown) => void;
  children?: ReactNode;
  tall?: boolean;
  /** Dragging does not turn the picture, because the pointer has another job here. */
  still?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const now = useRef(data);
  now.current = data;
  const tap = useRef(onTap);
  tap.current = onTap;
  const [state, setState] = useState<"wait" | "on" | "off">("wait");

  useEffect(() => {
    const el = box.current!;
    let gone = false;
    let stop = () => {};
    const start = async () => {
      const [T, kit, scene] = await Promise.all([import("three"), import("@/lib/scenes/kit"), make()]);
      if (gone) return;
      stop = kit.startShow(T, el, scene.default, () => now.current, { soft: !hasGPU(), still, onTap: (h) => tap.current?.(h), onNear: (i) => sound.string(i % 10, 0.1) });
      setState("on");
    };
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      start().catch(() => !gone && setState("off"));
    }, { rootMargin: "500px" });
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
    // A scene is built once. New data reaches it through `now`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mz-scene" data-tall={tall} data-state={state}>
      <div ref={box} className="mz-canvas" role="img" aria-label={label} />
      {state === "off" && <p className="mz-off">This device can&rsquo;t draw 3D right now. Everything below still works.</p>}
      {children}
    </div>
  );
}
