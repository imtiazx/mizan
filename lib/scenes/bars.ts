import type * as Three from "three";
import { ease, ink, type Maker } from "./kit.ts";

/** `solid` is what happened, `shell` is what was promised. Both run from 0 to 1. */
export interface BarData { rows: string[]; cols: string[]; cells: { solid: number; shell?: number; tone: "good" | "bad" | "brand" | "dim"; label?: string }[][]; tall?: number }

const bars: Maker<BarData> = (k) => {
  const { T, scene, world } = k;
  scene.add(new T.HemisphereLight("#ffe9da", "#2a120a", 2.1));
  const sun = new T.DirectionalLight("#fff", 2.4);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const box = new T.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const wire = new T.EdgesGeometry(box);
  const made: { m: Three.Mesh; e: Three.LineSegments; tag: ReturnType<typeof k.tag> }[][] = [];
  const names: ReturnType<typeof k.tag>[] = [];
  let tagsAt = "";

  return {
    view: { yaw: 0.52, pitch: 0.4, dist: 9.2, look: [0.15, 0.72, 0], swing: 0.1, wide: 1.25 },
    frame(d, dt) {
      const R = d.rows.length;
      const C = d.cols.length;
      const gx = 4.3 / C;
      const gz = 3.1 / R;
      const H = d.tall ?? 2;
      const x = (c: number) => (c - (C - 1) / 2) * gx;
      const z = (r: number) => (r - (R - 1) / 2) * gz;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        made[r] ??= [];
        if (!made[r][c]) {
          const m = new T.Mesh(box, new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 }));
          const e = new T.LineSegments(wire, k.line(ink.cream, 0.9));
          m.scale.y = 0.01;
          world.add(m, e);
          made[r][c] = { m, e, tag: k.tag("num") };
        }
        const o = made[r][c];
        const v = d.cells[r][c];
        const w = Math.min(gx, gz) * 0.62;
        o.m.position.set(x(c), 0, z(r));
        o.m.scale.set(w, ease(o.m.scale.y, Math.max(0.012, v.solid * H), dt, 5), w);
        (o.m.material as Three.MeshStandardMaterial).color.set({ good: ink.good, bad: ink.bad, brand: ink.brand, dim: "#7a5b4e" }[v.tone]);
        o.e.visible = v.shell !== undefined;
        if (v.shell !== undefined) {
          o.e.position.copy(o.m.position);
          o.e.scale.set(w * 1.05, ease(o.e.scale.y, Math.max(0.01, v.shell * H), dt, 5), w * 1.05);
        }
        o.tag.show(Boolean(v.label));
        o.tag.text(v.label ?? "");
        o.tag.set(x(c), Math.max(v.solid, v.shell ?? 0) * H + 0.17, z(r));
      }
      const key = d.rows.join() + d.cols.join();
      if (key !== tagsAt) {
        tagsAt = key;
        [...d.rows, ...d.cols].forEach((s, i) => {
          names[i] ??= k.tag("quiet");
          names[i].text(s);
          if (i < R) names[i].set(2.15 + gx * 0.42, 0, z(i));
          else names[i].set(x(i - R), 0, 1.55 + gz * 0.38);
        });
      }
    },
  };
};
export default bars;
