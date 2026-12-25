import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type * as Three from "three";
import { ease, ink, type Maker } from "./kit.ts";

export interface Weight { id: string; name: string; mass: number; side: "left" | "right"; kind: "demo" | "good" | "bad" }
export interface ScaleData { weights: Weight[]; names?: [string, string] }

const REACH = 1.75;
const DROP = 1.5;

/** A balance that obeys torque: the beam swings, overshoots and settles. */
const scale: Maker<ScaleData> = (k) => {
  const { T, scene, world, gl } = k;
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();
  const sun = new T.DirectionalLight("#ffd9b8", 3.2);
  sun.position.set(3, 5, 4);
  const rim = new T.DirectionalLight(ink.brand, 3);
  rim.position.set(-4, 2, -4);
  scene.add(sun, rim);

  const metal = new T.MeshStandardMaterial({ color: "#d9a274", metalness: 1, roughness: 0.24 });
  const dark = new T.MeshStandardMaterial({ color: "#5a3a2a", metalness: 0.9, roughness: 0.42 });
  const turn = (pts: [number, number][], m: Three.Material) => new T.Mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 64), m);
  world.add(
    turn([[0, -1.5], [0.85, -1.5], [0.88, -1.44], [0.8, -1.38], [0.34, -1.32], [0.16, -1.2], [0.085, -1.0], [0.07, -0.2], [0.1, -0.12], [0.07, -0.04], [0.055, 1.1], [0.11, 1.18], [0.12, 1.26], [0.05, 1.34], [0, 1.36]], metal),
    turn([[0, -1.56], [0.98, -1.56], [1.0, -1.52], [0.98, -1.5], [0, -1.5]], dark),
  );
  const beam = new T.Group();
  beam.position.y = 1.22;
  const arm = new T.Shape();
  arm.moveTo(-REACH, 0.02);
  arm.quadraticCurveTo(-0.7, 0.05, 0, 0.13);
  arm.quadraticCurveTo(0.7, 0.05, REACH, 0.02);
  arm.lineTo(REACH, -0.02);
  arm.quadraticCurveTo(0.7, -0.05, 0, -0.09);
  arm.quadraticCurveTo(-0.7, -0.05, -REACH, -0.02);
  const armG = new T.ExtrudeGeometry(arm, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 24 });
  armG.translate(0, 0, -0.025);
  beam.add(new T.Mesh(armG, metal));
  const hub = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, 40), dark);
  hub.rotation.x = Math.PI / 2;
  beam.add(hub);
  for (const s of [-1, 1]) {
    const tip = new T.Mesh(new T.SphereGeometry(0.045, 24, 16), metal);
    tip.position.x = s * REACH;
    beam.add(tip);
  }
  const needle = new T.Mesh(new T.ConeGeometry(0.018, 0.6, 12), new T.MeshStandardMaterial({ color: ink.brand, metalness: 0.4, roughness: 0.4 }));
  needle.position.y = 0.4;
  beam.add(needle);
  world.add(beam);

  const pans = [-1, 1].map(() => {
    const g = new T.Group();
    const dish = turn([[0, -0.1], [0.3, -0.085], [0.55, -0.035], [0.64, 0.02], [0.66, 0.03], [0.65, 0.045], [0.62, 0.035], [0.53, -0.015], [0.3, -0.06], [0, -0.075]], metal);
    g.add(dish);
    const pts: number[] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      pts.push(0, DROP, 0, Math.cos(a) * 0.64, 0.03, Math.sin(a) * 0.64);
    }
    const lines = new T.BufferGeometry();
    lines.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    g.add(new T.LineSegments(lines, k.line("#e0b190", 0.75)));
    world.add(g);
    return g;
  });

  const paint: Record<Weight["kind"], Three.Material> = {
    good: new T.MeshStandardMaterial({ color: ink.good, metalness: 0.15, roughness: 0.28 }),
    bad: new T.MeshStandardMaterial({ color: ink.bad, metalness: 0.1, roughness: 0.6, flatShading: true }),
    demo: new T.MeshPhysicalMaterial({ color: "#ffe9d6", metalness: 0, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.55, clearcoat: 1 }),
  };
  const held = new Map<string, { mesh: Three.Mesh; side: number; y: number; v: number; r: number; w: Weight; tag: ReturnType<typeof k.tag> }>();
  const names = [k.tag("quiet"), k.tag("quiet")];
  let tilt = 0;
  let speed = 0;

  return {
    view: { yaw: 0.28, pitch: 0.14, dist: 7.7, look: [0, -0.02, 0], swing: 0.16, wide: 1.25 },
    frame(d, dt, time) {
      const now = new Set(d.weights.map((w) => w.id));
      for (const [id, h] of held) if (!now.has(id)) { h.mesh.removeFromParent(); h.mesh.geometry.dispose(); h.tag.show(false); held.delete(id); }
      const count = [0, 0];
      const total = [0, 0];
      for (const w of d.weights) {
        const s = w.side === "left" ? 0 : 1;
        let h = held.get(w.id);
        const r = w.kind === "demo" ? 0.36 : 0.1 + 0.085 * Math.sqrt(w.mass);
        if (!h || h.side !== s || h.w.mass !== w.mass) {
          const was = h;
          if (h) { h.mesh.removeFromParent(); h.mesh.geometry.dispose(); }
          const g = w.kind === "bad" ? new T.DodecahedronGeometry(r, 0) : new T.SphereGeometry(r, 40, 28);
          h = { mesh: new T.Mesh(g, paint[w.kind]), side: s, y: was && was.side === s ? was.y : 2.2, v: 0, r, w, tag: was?.tag ?? k.tag(w.kind) };
          pans[s].add(h.mesh);
          held.set(w.id, h);
        }
        const i = count[s]++;
        // Fill the dish from the middle outward, then start a second layer.
        const layer = i < 7 ? 0 : 1;
        const j = i % 7;
        const a = j * 1.05 + s + layer * 0.5;
        const out = j === 0 && layer === 0 ? 0 : 0.34 - layer * 0.12;
        const rest = -0.07 + r + (out ? 0.045 : 0) + layer * 0.3;
        h.v -= 9 * dt;
        h.y += h.v * dt;
        if (h.y < rest) { h.y = rest; h.v = Math.abs(h.v) > 0.6 ? -h.v * 0.28 : 0; }
        if (dt > 1) h.y = rest;
        h.mesh.position.set(Math.cos(a) * out, h.y, Math.sin(a) * out);
        if (h.y < rest + 0.3) total[s] += w.mass;
        const p = pans[s].position;
        h.tag.text(w.name);
        h.tag.show(w.kind === "demo" && Boolean(w.name));
        h.tag.set(p.x, p.y + h.y + r + 0.16, p.z);
      }
      const want = Math.max(-0.3, Math.min(0.3, (total[0] - total[1]) * 0.035));
      if (dt > 1) tilt = want;
      else {
        speed += ((want - tilt) * 26 - speed * 2.6) * dt;
        tilt += speed * dt;
      }
      const breath = k.calm ? 0 : Math.sin(time * 0.9) * 0.004;
      beam.rotation.z = tilt + breath;
      pans.forEach((g, i) => {
        const s = i ? 1 : -1;
        g.position.set(s * REACH * Math.cos(tilt + breath), 1.22 + s * REACH * Math.sin(tilt + breath) - DROP, 0);
        g.rotation.z = speed * -0.12;
        names[i].text(d.names?.[i] ?? "");
        names[i].show(Boolean(d.names?.[i]));
        names[i].set(g.position.x, g.position.y - 0.34, 0);
      });
    },
  };
};
export default scale;
