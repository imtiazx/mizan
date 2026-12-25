import type * as Three from "three";
import { ease, ink, rgb, type Maker } from "./kit.ts";

export interface ThreadData { lines: number; links: { from: number | null; state: "open" | "ok" | "bad" | "loose" }[]; active: number | null; missing: number | null; heads?: [string, string] }
const SEG = 40;

/** Claims on the right, the note on the left. Supported claims are held by a tight thread. The rest hang. */
const threads: Maker<ThreadData> = (k) => {
  const { T, world } = k;
  const dots = k.dots(16);
  const ropes = Array.from({ length: 10 }, () => {
    const l = new T.Line(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(new Float32Array(SEG * 3), 3)), k.line(ink.dim, 0.5));
    l.frustumCulled = false;
    world.add(l);
    return { l, tight: 0, cut: 0, op: 0 };
  });
  for (const x of [-2.35, 2.35]) {
    const post = new T.Mesh(new T.PlaneGeometry(0.03, 3.4), k.glass(ink.cream, 0.16));
    post.position.x = x;
    world.add(post);
  }
  const left = Array.from({ length: 8 }, () => k.tag("quiet"));
  const right = Array.from({ length: 8 }, () => k.tag());
  const head = [k.tag("quiet"), k.tag("quiet")];
  head[0].set(-2.35, 2.0, 0);
  head[1].set(2.35, 2.0, 0);
  const y = (i: number, n: number) => 1.55 - (i * 3.1) / Math.max(1, n - 1);
  const zig = (i: number) => ((i * 7) % 3 - 1) * 0.35;

  return {
    view: { yaw: 0.18, pitch: 0.06, dist: 9.6, look: [0, 0.1, 0], swing: 0.2, wide: 1.34 },
    frame(d, dt, time) {
      head.forEach((h, i) => h.text(d.heads?.[i] ?? ""));
      for (let i = 0; i < 8; i++) {
        const lost = d.missing === i;
        dots.at.set([-2.35, y(i, d.lines), zig(i)], i * 3);
        dots.paint(i, rgb(lost ? ink.bad : ink.cream));
        dots.size[i] = lost ? 1.8 + Math.sin(time * 4) * 0.3 : 1;
        left[i].text(lost ? `Line ${i + 1}, never mentioned` : `Line ${i + 1}`);
        left[i].tone(lost ? "bad" : "quiet");
        left[i].set(-2.35 - (lost ? 0 : 0.42), y(i, d.lines) + (lost ? 0.24 : 0), zig(i));
      }
      d.links.forEach((c, i) => {
        const on = d.active === i;
        const color = c.state === "ok" ? ink.good : c.state === "open" ? (on ? ink.brand : ink.dim) : ink.bad;
        const yb = y(i, d.links.length);
        const zb = -zig(i + 1);
        dots.at.set([2.35, yb, zb], (8 + i) * 3);
        dots.paint(8 + i, rgb(c.state === "open" ? (on ? ink.brand : ink.cream) : color));
        dots.size[8 + i] = on ? 1.7 : 1.1;
        right[i].text(`Claim ${i + 1}`);
        right[i].tone(c.state === "ok" ? "good" : c.state === "open" ? (on ? "on" : "") : "bad");
        right[i].set(2.35 + 0.46, yb, zb);
        const r = ropes[i];
        r.tight = ease(r.tight, c.state === "ok" ? 1 : 0, dt, 5);
        r.cut = ease(r.cut, c.state === "loose" || (c.state === "bad" && c.from === null) ? 1 : c.state === "bad" ? 0.55 : 0, dt, 2.5);
        const m = r.l.material as Three.LineBasicMaterial;
        m.color.set(color);
        m.opacity = ease(m.opacity, c.state === "open" ? (on ? 0.8 : 0.28) : 0.95, dt, 5);
        const from = c.state === "open" || c.from === null ? null : c.from;
        const a = r.l.geometry.attributes.position;
        for (let j = 0; j < SEG; j++) {
          const u = j / (SEG - 1); // 0 at the claim, 1 at the note
          const sway = Math.sin(time * 1.6 + i + u * 5) * 0.05 * (1 - r.tight) * u;
          if (from === null || r.cut > 0.9) {
            // Nothing holds this end.
            const len = c.state === "open" ? 1.5 : 1.1;
            a.setXYZ(j, 2.35 - u * len * (1 - 0.72 * r.cut) + sway, yb - u * u * (0.5 + r.cut * 0.7), zb + sway);
          } else {
            const ya = y(from, d.lines);
            const sag = (1 - r.tight) * 0.7 * Math.sin(u * Math.PI);
            const fray = c.state === "bad" && u > 0.42 && u < 0.58 ? Math.sin(time * 9 + j * 3) * 0.05 : 0;
            a.setXYZ(j, 2.35 - 4.7 * u, yb + (ya - yb) * u - sag + fray, zb + (zig(from) - zb) * u + sway);
          }
        }
        a.needsUpdate = true;
      });
      dots.push();
    },
  };
};
export default threads;
