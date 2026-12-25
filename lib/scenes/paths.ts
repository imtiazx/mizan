import type * as Three from "three";
import { ease, ink, rgb, type Maker } from "./kit.ts";

/** `shown` is true once the visitor has judged a run. Until then every run looks equally perfect. */
export interface PathData { road: string[]; runs: { name: string; slip: number; shown: boolean }[]; active: number; says: string }
const SEG = 60;

const paths: Maker<PathData> = (k) => {
  const { T, world } = k;
  const N = 5;
  const x = (i: number) => (i - (N - 1) / 2) * 1.45;
  const lane = (r: number) => (r - 1.5) * 0.78;
  const dots = k.dots(4 * N + 4 * 14);
  const ribbons = Array.from({ length: 4 }, () => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(SEG * 6), 3));
    const ix: number[] = [];
    for (let i = 0; i < SEG - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    const m = k.glass(ink.cream, 0.3);
    const mesh = new T.Mesh(g, m);
    mesh.frustumCulled = false;
    world.add(mesh);
    return { g, m, off: 0 };
  });
  const stops = Array.from({ length: N }, () => k.tag("quiet"));
  const names = Array.from({ length: 4 }, () => k.tag());
  const done = k.tag("quiet");
  for (let i = 0; i < N; i++) {
    const p = new T.Mesh(new T.PlaneGeometry(3.4, 1.5), k.glass(ink.cream, 0.035));
    p.rotation.y = Math.PI / 2;
    p.position.set(x(i), 0.2, 0);
    world.add(p);
  }
  /** How far run r has left the road at position u along it. */
  const leave = (u: number, slip: number, off: number) => {
    if (slip < 0) return 0;
    const s = slip / (N - 1);
    const p = Math.max(0, u - s + 0.06);
    return off * (p * p * 3.2 + (p > 0 ? 0.12 * Math.min(1, p * 9) : 0));
  };

  return {
    view: { yaw: -0.42, pitch: 0.36, dist: 8, look: [-0.25, -0.1, 0], swing: 0.07, wide: 1.9 },
    frame(d, dt, time) {
      d.road.forEach((s, i) => { stops[i].text(s); stops[i].set(x(i), 1.12 + (i % 2) * 0.22, -1.7); });
      done.text(d.says);
      done.set(x(N - 1) + 0.1, 0.72, 1.75);
      let q = 4 * N;
      d.runs.forEach((r, i) => {
        const b = ribbons[i];
        b.off = ease(b.off, r.shown ? 1 : 0, dt, 2.4);
        const on = d.active === i;
        const tone = !r.shown ? (on ? ink.brand : ink.cream) : r.slip < 0 ? ink.good : ink.bad;
        b.m.color.set(tone);
        b.m.opacity = ease(b.m.opacity, on ? 0.75 : r.shown ? 0.5 : 0.22, dt, 6);
        const a = b.g.attributes.position;
        const half = on ? 0.13 : 0.085;
        const spot = (u: number): [number, number, number] => {
          const l = leave(u, r.slip, b.off);
          return [x(0) + (x(N - 1) - x(0)) * u, -l * 0.9, lane(i) + l * (i < 2 ? -0.35 : 0.35)];
        };
        for (let j = 0; j < SEG; j++) {
          const p = spot(j / (SEG - 1));
          a.setXYZ(j * 2, p[0], p[1], p[2] - half);
          a.setXYZ(j * 2 + 1, p[0], p[1], p[2] + half);
        }
        a.needsUpdate = true;
        for (let s = 0; s < N; s++) {
          const m = i * N + s;
          dots.at.set(spot(s / (N - 1)), m * 3);
          const slipped = r.shown && s === r.slip;
          dots.paint(m, rgb(slipped ? ink.bad : r.shown && r.slip < 0 ? ink.good : ink.cream));
          dots.size[m] = slipped ? 2.2 + Math.sin(time * 4) * 0.25 : on ? 1.4 : 1;
        }
        for (let s = 0; s < 14; s++, q++) {
          const u = (s / 14 + time * 0.11) % 1;
          const p = spot(u);
          dots.at.set([p[0], p[1] + 0.05, p[2]], q * 3);
          dots.paint(q, rgb(tone));
          dots.size[q] = 0.42;
          dots.fade[q] = (on ? 1 : 0.4) * Math.min(1, u * 8, (1 - u) * 8);
        }
        names[i].text(r.name);
        names[i].tone(on ? "on" : r.shown ? (r.slip < 0 ? "good" : "bad") : "");
        names[i].set(x(0) - 0.5, 0, lane(i));
      });
      dots.push();
    },
  };
};
export default paths;
