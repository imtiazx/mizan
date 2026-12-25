import type * as Three from "three";
import { ease, ink, rgb, type Maker } from "./kit.ts";

/** A family car made of lines. `alive` is false at the moment the fault strikes. */
export interface CarData { cold: boolean; rough: boolean; moving: boolean; alive: boolean; look: "car" | "wires" }

const top = (x: number) => (x < -1.75 ? 0.86 - (x + 1.75) ** 2 * 1.4 : x < -0.95 ? 0.86 + (x + 1.75) * 0.68 : x < 0.55 ? 1.4 + 0.05 * Math.cos((x + 0.2) * 1.8) : x < 1.35 ? 1.43 - (x - 0.55) * 0.68 : 0.89 - ((x - 1.35) / 0.8) ** 2 * 0.24);
const wide = (x: number, h: number) => 0.86 * Math.min(1, 1.03 - (Math.abs(x) / 2.2) ** 6) * (h > 0.86 ? 1 - (h - 0.86) * 0.42 : 1 - Math.max(0, 0.42 - h) * 0.35);

const car: Maker<CarData> = (k) => {
  const { T, world, scene } = k;
  const body = new T.Group();
  world.add(body);
  // Rings across the car and lines along it.
  const pts: number[] = [];
  const at = (x: number, u: number): [number, number, number] => {
    const t = top(x);
    const h = 0.24 + (t - 0.24) * Math.min(1, Math.sin(Math.min(u, 1 - u) * Math.PI) * 1.16);
    const side = u < 0.5 ? 1 : -1;
    const roof = Math.max(0, (Math.min(u, 1 - u) - 0.33) / 0.17);
    return [x, h, side * wide(x, h) * (1 - roof ** 2)];
  };
  const XS = 34, US = 22;
  for (let i = 0; i <= XS; i++) for (let j = 0; j < US; j++) {
    const x = -2.12 + (4.27 * i) / XS;
    pts.push(...at(x, j / US), ...at(x, (j + 1) / US));
    if (i < XS && j % 2 === 0) pts.push(...at(x, j / US), ...at(-2.12 + (4.27 * (i + 1)) / XS, j / US));
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const shell = k.line("#ffd9bf", 0.2);
  body.add(new T.LineSegments(g, shell));
  const wheels: Three.Mesh[] = [];
  for (const x of [-1.32, 1.34]) for (const z of [-0.8, 0.8]) {
    const w = new T.Mesh(new T.TorusGeometry(0.31, 0.07, 10, 36), new T.MeshBasicMaterial({ color: "#7b5546", wireframe: true, transparent: true, opacity: 0.55 }));
    w.position.set(x, 0.32, z);
    world.add(w);
    wheels.push(w);
  }
  // The wiring: one trunk with branches. C217 sits where dash and body meet.
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  const joint = v(0.62, 0.62, 0.68);
  const runs: { c: Three.CatmullRomCurve3; dead: boolean }[] = [
    { c: new T.CatmullRomCurve3([v(1.6, 0.7, 0.3), v(1.2, 0.62, 0.6), joint]), dead: false },
    { c: new T.CatmullRomCurve3([joint, v(0.7, 0.85, 0.45), v(0.72, 0.98, 0.1)]), dead: true },
    { c: new T.CatmullRomCurve3([joint, v(0.1, 0.34, 0.7), v(-0.9, 0.34, 0.68), v(-1.95, 0.72, 0.5)]), dead: true },
    { c: new T.CatmullRomCurve3([joint, v(0.1, 0.5, 0.78), v(-0.2, 0.72, 0.84)]), dead: true },
    { c: new T.CatmullRomCurve3([v(1.6, 0.7, 0.3), v(0.6, 0.3, -0.2), v(-0.6, 0.26, 0)]), dead: false },
  ];
  const wires = runs.map((r) => {
    const m = k.line(ink.brand, 0.7);
    body.add(new T.Line(new T.BufferGeometry().setFromPoints(r.c.getPoints(40)), m));
    return m;
  });
  const PER = 16;
  const SNOW = 240;
  const ROAD = 200;
  const dots = k.dots(runs.length * PER + SNOW + ROAD + 6);
  const tags = ([["Screen", 0.72, 1.16, 0.1], ["Rear light", -1.95, 0.92, 0.5], ["Door", -0.2, 0.92, 0.95], ["12 V battery", 1.6, 0.94, 0.3], ["High-voltage battery", -0.6, 0.06, 0], ["Connector C217", 0.62, 0.42, 0.95]] as const).map(([name, x, y, z], i) => {
    const t = k.tag(i === 5 ? "on" : "quiet");
    t.text(name);
    t.set(x, y, z);
    return t;
  });
  const beams = [0.52, -0.52].map((z) => {
    const m = k.glass("#fff0d8", 0);
    const b = new T.Mesh(new T.ConeGeometry(0.42, 2.6, 32, 1, true), m);
    b.rotation.z = Math.PI / 2;
    b.position.set(3.35, 0.58, z);
    world.add(b);
    return m;
  });
  let on = 1;
  let shake = 0;
  let snow = 0;
  let roll = 0;
  let wire = 0;

  return {
    view: { yaw: 0.55, pitch: 0.2, dist: 9.2, look: [0.2, 0.72, 0], swing: 0.16, wide: 1.5 },
    frame(d, dt, time) {
      on = ease(on, d.alive ? 1 : 0, dt, d.alive ? 4 : 18);
      shake = ease(shake, d.rough && d.moving && !k.calm ? 1 : 0, dt, 4);
      snow = ease(snow, d.cold ? 1 : 0, dt, 2);
      wire = ease(wire, d.look === "wires" ? 1 : 0, dt, 3);
      roll += (d.moving ? 2.4 : 0) * Math.min(dt, 0.1);
      const jolt = Math.sin(time * 31) * Math.sin(time * 7.3) * 0.025 * shake;
      body.position.y = jolt;
      body.rotation.z = Math.sin(time * 23) * 0.006 * shake;
      shell.opacity = (0.24 - wire * 0.14) * (0.45 + on * 0.55);
      wheels.forEach((w) => (w.rotation.z = -roll * 3));
      beams.forEach((m) => (m.opacity = 0.08 * on));
      let q = 0;
      runs.forEach((r, i) => {
        const live = r.dead ? on : 1;
        wires[i].color.set(live > 0.5 ? ink.brand : ink.bad);
        wires[i].opacity = 0.3 + wire * 0.5;
        for (let j = 0; j < PER; j++, q++) {
          const u = (j / PER + time * 0.22) % 1;
          const p = r.c.getPoint(u);
          dots.at.set([p.x, p.y + jolt, p.z], q * 3);
          dots.paint(q, rgb(ink.brand));
          dots.size[q] = 0.62;
          dots.fade[q] = live * (0.55 + wire * 0.45);
        }
      });
      for (let i = 0; i < SNOW; i++, q++) {
        const a = i * 2.39996;
        const y = 2.6 - ((i * 0.137 + time * 0.45) % 1) * 2.7;
        dots.at.set([((i * 0.731 + (d.moving ? -time * 0.35 : 0) + 100) % 1) * 9 - 4.5, y, Math.sin(a) * 2.4], q * 3);
        dots.paint(q, [0.86, 0.93, 1]);
        dots.size[q] = 0.34;
        dots.fade[q] = snow * 0.75;
      }
      for (let i = 0; i < ROAD; i++, q++) {
        const x = 4.8 - ((((i * 0.6180339) % 1) * 9.6 + roll) % 9.6);
        const bump = d.rough ? (((i * 7) % 5) / 5) * 0.09 : 0;
        dots.at.set([x, bump - 0.02, (((i * 0.4142135) % 1) - 0.5) * 3.4], q * 3);
        dots.paint(q, rgb(ink.dim));
        dots.size[q] = d.rough ? 0.62 : 0.4;
        dots.fade[q] = 0.55;
      }
      const things: [number, number, number, boolean][] = [[0.72, 0.98, 0.1, true], [-1.98, 0.74, 0.5, true], [-0.2, 0.72, 0.86, true], [1.6, 0.7, 0.3, false], [-0.6, 0.26, 0, false], [joint.x, joint.y, joint.z, false]];
      things.forEach(([x, y, z, dead], i) => {
        dots.at.set([x, y + jolt, z], q * 3);
        const live = dead ? on : 1;
        dots.paint(q, rgb(i === 5 ? (d.alive ? ink.brand : ink.bad) : live > 0.5 ? ink.cream : ink.bad));
        dots.size[q] = i === 5 ? 2.2 + (d.alive ? 0 : Math.sin(time * 14) * 0.7) : 1.7;
        dots.fade[q] = 0.4 + live * 0.6;
        q++;
      });
      tags.forEach((t, i) => { t.show(d.look === "wires" || (i === 5 && !d.alive)); t.tone(i === 5 ? (d.alive ? "on" : "bad") : things[i][3] && !d.alive ? "bad" : "quiet"); });
      scene.fog = null;
      dots.push();
    },
  };
};
export default car;
