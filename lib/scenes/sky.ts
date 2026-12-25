import type * as Three from "three";
import { ease, ink, rgb, type Maker } from "./kit.ts";

export interface SkyData { stars: { id: string; name: string; family: string; lit: boolean }[]; families: string[]; active: string | null }

/** All metrics as a night sky. Each family is a small constellation. */
const sky: Maker<SkyData> = (k) => {
  const { T, world } = k;
  const MAX = 40;
  const dots = k.dots(MAX + 320);
  for (let i = 0; i < 320; i++) {
    const a = i * 2.39996;
    const y = 1 - (2 * (i + 0.5)) / 320;
    const r = Math.sqrt(1 - y * y) * (3.6 + (i % 7) * 0.2);
    dots.at.set([Math.cos(a) * r, y * 2.5, Math.sin(a) * r - 0.6], (MAX + i) * 3);
    dots.size[MAX + i] = 0.22 + (i % 3) * 0.06;
    dots.fade[MAX + i] = 0.32;
    dots.paint(MAX + i, rgb(ink.dim));
  }
  const tags = Array.from({ length: MAX }, () => k.tag());
  const hit: Three.Mesh[] = [];
  let ids: string[] = [];
  const at: [number, number, number][] = [];
  const web = new T.LineSegments(new T.BufferGeometry(), k.line(ink.cream, 0.16));
  world.add(web);
  const glow = new Float32Array(MAX);
  const clans = Array.from({ length: 9 }, () => k.tag("quiet"));
  const below = new Set<number>();

  return {
    view: { yaw: 0, pitch: 0.12, dist: 8, swing: 0.16, wide: 1.95 },
    frame(d, dt, time) {
      if (!ids.length) {
        ids = d.stars.map((s) => s.id);
        const lines: number[] = [];
        d.families.forEach((f, i) => {
          const a = (i / d.families.length) * Math.PI * 2 + 0.3;
          const cx = Math.cos(a) * 2.75, cy = Math.sin(a) * 1.32, cz = Math.sin(a * 2) * 0.7;
          const mine = d.stars.map((s, j) => ({ s, j })).filter((x) => x.s.family === f);
          clans[i].text(f);
          clans[i].set(cx, mine.length === 1 ? cy - 0.3 : cy, cz);
          let prev: number[] | null = null;
          mine.forEach(({ j }, n) => {
            const b = (n / Math.max(1, mine.length)) * Math.PI * 2 + i;
            const r = mine.length === 1 ? 0 : 0.56;
            const p: [number, number, number] = [cx + Math.cos(b) * r * 1.35, cy + Math.sin(b) * r * 0.75, cz + Math.sin(b * 2) * 0.35];
            at[j] = p;
            if (Math.sin(b) < 0) below.add(j);
            if (prev) lines.push(...prev, ...p);
            prev = p;
            const m = new T.Mesh(new T.SphereGeometry(0.24, 8, 6), new T.MeshBasicMaterial({ visible: false }));
            m.position.set(...p);
            m.userData.id = d.stars[j].id;
            world.add(m);
            hit.push(m);
          });
        });
        web.geometry.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
      }
      const many = d.stars.filter((s) => s.lit).length > 9;
      d.stars.forEach((s, i) => {
        const on = s.id === d.active;
        glow[i] = ease(glow[i], on ? 1.6 : s.lit ? 1 : 0, dt, 5);
        dots.at.set(at[i], i * 3);
        dots.paint(i, rgb(on ? ink.brand : s.lit ? (many ? ink.cream : ink.good) : ink.dim));
        dots.size[i] = 0.7 + glow[i] * 0.8 + (s.lit ? Math.sin(time * 2 + i) * 0.06 : 0);
        dots.fade[i] = 0.35 + Math.min(1, glow[i]) * 0.65;
        tags[i].show(on || (s.lit && !many));
        tags[i].text(s.name);
        tags[i].tone(on ? "on" : "good");
        tags[i].set(at[i][0], at[i][1] + (below.has(i) ? -0.24 : 0.24), at[i][2]);
      });
      for (let i = d.stars.length; i < MAX; i++) dots.fade[i] = 0;
      dots.push();
    },
    tap(ray) {
      return (ray.intersectObjects(hit)[0]?.object.userData.id as string | undefined) ?? null;
    },
  };
};
export default sky;
