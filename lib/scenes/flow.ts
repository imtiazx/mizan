import type * as Three from "three";
import { chance } from "../random.ts";
import { ease, ink, rgb, type Maker } from "./kit.ts";

export interface Traveler { bad: boolean; stop: string | null; late: string | null }
export interface FlowData { gates: { id: string; name: string; place: number }[]; travelers: Traveler[]; from: string; to: string; attack?: boolean }

const MAX = 380;
const START = -4.1;
const END = 4.1;

/** Requests travel left to right. Gates are your controls. What a gate stops falls out of the stream. */
const flow: Maker<FlowData> = (k) => {
  const { T, world } = k;
  const dots = k.dots(MAX);
  const seed = Array.from({ length: MAX }, (_, i) => ({ p: chance(`p${i}`), a: chance(`a${i}`) * Math.PI * 2, r: Math.sqrt(chance(`r${i}`)) * 0.62, v: 0.85 + chance(`v${i}`) * 0.3 }));
  const core = new T.Group();
  const shell = new T.Mesh(new T.IcosahedronGeometry(0.82, 2), new T.MeshBasicMaterial({ color: ink.cream, wireframe: true, transparent: true, opacity: 0.2, depthWrite: false }));
  const heart = new T.Mesh(new T.IcosahedronGeometry(0.34, 1), new T.MeshBasicMaterial({ color: ink.brand, wireframe: true, transparent: true, opacity: 0.75 }));
  core.add(shell, heart);
  world.add(core);
  const gates = new Map<string, { g: Three.Group; pane: Three.MeshBasicMaterial; edge: Three.LineBasicMaterial; x: number; on: number; tag: ReturnType<typeof k.tag> }>();
  const shape = new T.PlaneGeometry(1.7, 1.75);
  const frame = new T.EdgesGeometry(shape);
  const ends = [k.tag("quiet"), k.tag("quiet"), k.tag("quiet")];
  const cream = rgb(ink.cream);
  const bad = rgb(ink.bad);
  const slow = rgb(ink.brand);
  const good = rgb(ink.good);

  return {
    view: { yaw: -0.36, pitch: 0.24, dist: 7.7, look: [-0.38, -0.12, 0], swing: 0.07, wide: 2.15 },
    frame(d, dt, time) {
      const before = d.gates.filter((g) => g.place < 2);
      const after = d.gates.filter((g) => g.place >= 2);
      const spread = (list: typeof d.gates, a: number, b: number) => list.map((g, i) => ({ ...g, x: a + ((b - a) * (i + 1)) / (list.length + 1) }));
      const mid = before.length > after.length + 1 ? 0.7 : before.length + 1 < after.length ? -0.7 : 0;
      const placed = [...spread(before, START + 0.2, mid - 0.55), ...spread(after, mid + 0.55, END - 0.2)];
      core.position.x = ease(core.position.x, mid, dt, 3);
      shell.rotation.y = time * 0.25;
      heart.rotation.set(time * 0.6, time * 0.4, 0);
      const where = new Map(placed.map((g) => [g.id, g.x]));
      for (const g of placed) {
        let o = gates.get(g.id);
        if (!o) {
          const pane = k.glass(ink.good, 0);
          const edge = k.line(ink.good, 0);
          const group = new T.Group();
          group.add(new T.Mesh(shape, pane), new T.LineSegments(frame, edge));
          group.rotation.y = Math.PI / 2;
          group.position.x = g.x;
          world.add(group);
          o = { g: group, pane, edge, x: g.x, on: 0, tag: k.tag("gate") };
          gates.set(g.id, o);
        }
        o.x = g.x;
      }
      let n = 0;
      for (const [id, o] of gates) {
        const alive = where.has(id);
        o.on = ease(o.on, alive ? 1 : 0, dt, 5);
        o.pane.opacity = o.on * 0.13;
        o.edge.opacity = o.on * 0.85;
        o.g.position.x = ease(o.g.position.x, o.x, dt, 5);
        o.g.position.y = (1 - o.on) * 1.6;
        o.g.visible = o.on > 0.01;
        const i = placed.findIndex((g) => g.id === id);
        o.tag.show(alive);
        if (alive) {
          o.tag.text(String(i + 1));
          o.tag.set(o.g.position.x, 1.08, -0.85);
        }
        n++;
      }
      ends[0].text(d.from); ends[0].set(START + 0.35, 1.02, 0);
      ends[1].text(d.to); ends[1].set(END - 0.3, 1.02, 0);
      ends[2].text("The model"); ends[2].set(core.position.x, -1.08, 0);

      const total = d.travelers.length;
      for (let i = 0; i < MAX; i++) {
        const s = seed[i];
        if (!total) { dots.fade[i] = 0; continue; }
        const trip = s.p + time * 0.075 * s.v + (k.calm ? s.p : 0);
        const t = d.travelers[(i + Math.floor(trip) * 97) % total];
        const f = trip % 1;
        let x = START + (END - START) * f;
        const squeeze = 1 - 0.62 * Math.exp(-((x - core.position.x) ** 2) * 1.6);
        let y = Math.sin(s.a) * s.r * squeeze;
        let z = Math.cos(s.a) * s.r * squeeze;
        let fade = Math.min(1, f * 12, (1 - f) * 12);
        const gate = t.stop ?? t.late;
        const gx = gate ? where.get(gate) : undefined;
        if (gx !== undefined && x > gx) {
          // Stopped here: bounce back a little, then fall.
          const past = x - gx;
          x = gx - Math.min(0.22, past * 0.5);
          y -= past * past * 1.3;
          z += past * 0.12 * Math.cos(s.a * 3);
          fade *= Math.max(0, 1 - past / 1.25);
        }
        dots.at[i * 3] = x; dots.at[i * 3 + 1] = y; dots.at[i * 3 + 2] = z;
        dots.paint(i, t.bad ? bad : t.late && gx !== undefined ? slow : d.attack ? good : cream);
        dots.size[i] = t.bad ? 1.25 : 0.72;
        dots.fade[i] = fade * (t.bad ? 1 : 0.62);
      }
      dots.push();
    },
  };
};
export default flow;
