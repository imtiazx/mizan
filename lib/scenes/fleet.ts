import { ease, ink, rgb, type Maker } from "./kit.ts";

/** 240 cars. Each stands in the group it belongs to. Red ones came back with the same fault. */
export interface FleetData { cars: { group: number; ghost: boolean }[]; groups: string[]; hot: number | null }

const fleet: Maker<FleetData> = (k) => {
  const { T, world } = k;
  const MAX = 240;
  const dots = k.dots(MAX);
  const tags = Array.from({ length: 8 }, () => k.tag());
  const rings = Array.from({ length: 8 }, () => {
    const m = new T.Mesh(new T.CircleGeometry(1, 56), k.glass(ink.brand, 0));
    m.rotation.x = -Math.PI / 2;
    world.add(m);
    return m;
  });
  const goal = new Float32Array(MAX * 3);
  return {
    view: { yaw: 0.3, pitch: 0.5, dist: 8.4, look: [0, 0.3, 0], swing: 0.12, wide: 1.9 },
    frame(d, dt, time, fresh) {
      const G = d.groups.length;
      const x = (g: number) => (g - (G - 1) / 2) * (6.6 / Math.max(3, G));
      if (fresh) {
        const seen = Array<number>(G).fill(0);
        // Red cars are stacked first, so that a bad group shows a red core.
        d.cars.map((c, i) => ({ ...c, i })).sort((a, b) => Number(b.ghost) - Number(a.ghost)).forEach((c) => {
          const n = seen[c.group]++;
          const r = 0.105 * Math.sqrt(n);
          const a = n * 2.39996;
          goal.set([x(c.group) + Math.cos(a) * r, 0.1 + (c.ghost ? 0.5 : 0), Math.sin(a) * r], c.i * 3);
        });
        rings.forEach((m, g) => { m.visible = g < G; if (g < G) { m.scale.setScalar(0.105 * Math.sqrt(seen[g]) + 0.12); m.position.set(x(g), 0, 0); } });
      }
      for (let i = 0; i < MAX; i++) {
        const c = d.cars[i];
        for (let a = 0; a < 3; a++) dots.at[i * 3 + a] = ease(dots.at[i * 3 + a], goal[i * 3 + a] + (a === 1 && c.ghost ? Math.sin(time * 2 + i) * 0.04 : 0), dt, 2.5 + (i % 7) * 0.3);
        dots.paint(i, rgb(c.ghost ? ink.bad : ink.cream));
        dots.size[i] = c.ghost ? 1.15 : 0.7;
        dots.fade[i] = c.ghost ? 1 : 0.45;
      }
      rings.forEach((m, g) => ((m.material as import("three").MeshBasicMaterial).opacity = g === d.hot ? 0.34 : 0.1));
      tags.forEach((t, g) => { t.show(g < G); if (g < G) { t.text(d.groups[g]); t.tone(g === d.hot ? "on" : ""); t.set(x(g), 1.15, 0); } });
      dots.push();
    },
  };
};
export default fleet;
