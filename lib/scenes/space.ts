import type * as Three from "three";
import { ease, ink, rgb, type Maker } from "./kit.ts";

export interface SpaceData {
  spots: [number, number, number][];
  names: string[];
  query: [number, number, number];
  hits: number[];
  useful: boolean[];
  old: boolean[];
  hidden: boolean[];
}
const S = 1.75;

/** Documents as points. The question lands among them and reaches for its nearest results. */
const space: Maker<SpaceData> = (k) => {
  const { T, world } = k;
  const N = 20;
  const dots = k.dots(N + 1 + 260);
  // Faint dust, only for depth.
  for (let i = 0; i < 260; i++) {
    const a = i * 2.39996;
    const y = 1 - (2 * (i + 0.5)) / 260;
    const r = Math.sqrt(1 - y * y) * (2.5 + (i % 5) * 0.14);
    dots.at.set([Math.cos(a) * r, y * 2.1, Math.sin(a) * r], (N + 1 + i) * 3);
    dots.size[N + 1 + i] = 0.26;
    dots.fade[N + 1 + i] = 0.35;
    dots.paint(N + 1 + i, rgb(ink.dim));
  }
  const lines = Array.from({ length: 10 }, () => {
    const l = new T.Line(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(new Float32Array(24 * 3), 3)), k.line(ink.brand, 0));
    l.frustumCulled = false;
    world.add(l);
    return l;
  });
  const tags = Array.from({ length: N }, () => k.tag());
  const me = k.tag("on");
  me.text("Your question");
  const q = [0, 0, 0];
  const grow = new Float32Array(N);

  return {
    view: { yaw: 0.5, pitch: 0.22, dist: 8.4, swing: 0.3, wide: 1.1 },
    frame(d, dt, time) {
      for (let a = 0; a < 3; a++) q[a] = ease(q[a], d.query[a] * S * (a === 1 ? 0.85 : 1), dt, 4);
      d.spots.forEach((s, i) => {
        const rank = d.hits.indexOf(i);
        const hit = rank >= 0;
        grow[i] = ease(grow[i], hit ? 1 : 0, dt, 5);
        const x = s[0] * S, y = s[1] * S * 0.85, z = s[2] * S;
        dots.at.set([x, y, z], i * 3);
        dots.paint(i, rgb(hit ? (d.old[i] ? ink.bad : d.useful[i] ? ink.good : ink.brand) : ink.cream));
        dots.size[i] = 1 + grow[i] * 1.15;
        dots.fade[i] = d.hidden[i] ? 0.12 : hit ? 1 : 0.5;
        tags[i].show(hit && rank < 5);
        tags[i].text(`${rank + 1}  ${d.names[i]}`);
        tags[i].tone(d.old[i] ? "bad" : d.useful[i] ? "good" : "");
        tags[i].set(x, y + 0.27, z);
      });
      dots.at.set(q as [number, number, number], N * 3);
      dots.paint(N, rgb(ink.brand));
      dots.size[N] = 2.3 + Math.sin(time * 3) * 0.15;
      me.set(q[0], q[1] - 0.32, q[2]);
      lines.forEach((l, r) => {
        const i = d.hits[r];
        const m = l.material as Three.LineBasicMaterial;
        m.opacity = i === undefined ? 0 : ease(m.opacity, 0.85 - r * 0.07, dt, 4);
        if (i === undefined) return;
        m.color.set(d.old[i] ? ink.bad : d.useful[i] ? ink.good : ink.brand);
        const a = l.geometry.attributes.position;
        const e = [d.spots[i][0] * S, d.spots[i][1] * S * 0.85, d.spots[i][2] * S];
        for (let j = 0; j < 24; j++) {
          const u = j / 23;
          a.setXYZ(j, q[0] + (e[0] - q[0]) * u, q[1] + (e[1] - q[1]) * u + Math.sin(u * Math.PI) * 0.16, q[2] + (e[2] - q[2]) * u);
        }
        a.needsUpdate = true;
      });
      dots.push();
    },
  };
};
export default space;
