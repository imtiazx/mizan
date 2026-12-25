import { ease, ink, rgb, type Maker } from "./kit.ts";

/** Inside one connector. `gap` runs from 0 (good contact) to 1 (open). */
export interface PinData { gap: number; wear: number; shake: number; pull?: [number, number] }

const pin: Maker<PinData> = (k) => {
  const { T, world, scene } = k;
  scene.add(new T.HemisphereLight("#ffe9da", "#2a120a", 1.6));
  const sun = new T.DirectionalLight("#fff", 3);
  sun.position.set(2, 4, 3);
  const rim = new T.DirectionalLight(ink.brand, 3);
  rim.position.set(-3, 1, -3);
  scene.add(sun, rim);
  const tin = new T.MeshStandardMaterial({ color: "#d8c9bf", metalness: 0.85, roughness: 0.32 });
  const copper = new T.MeshStandardMaterial({ color: "#d98b52", metalness: 0.9, roughness: 0.3 });
  const male = new T.Group();
  const rod = new T.Mesh(new T.BoxGeometry(2.7, 0.2, 0.62), tin);
  rod.position.x = -1.1;
  const tip = new T.Mesh(new T.ConeGeometry(0.31, 0.34, 4), tin);
  tip.rotation.set(0, 0, -Math.PI / 2);
  tip.scale.z = 1;
  tip.position.x = 0.4;
  male.add(rod);
  world.add(male);
  // The spring blades of the socket, above and below the pin.
  const blades = [1, -1].map((s) => {
    const shape = new T.CatmullRomCurve3([new T.Vector3(2.7, 0.42 * s, 0), new T.Vector3(1.5, 0.42 * s, 0), new T.Vector3(0.5, 0.24 * s, 0), new T.Vector3(-0.1, 0.13 * s, 0), new T.Vector3(-0.75, 0.32 * s, 0)]);
    const p = shape.getPoints(40);
    const v: number[] = [];
    const ix: number[] = [];
    p.forEach((q, i) => {
      for (const [dy, z] of [[0, 0.36], [0, -0.36], [0.07 * s, -0.36], [0.07 * s, 0.36]]) v.push(q.x, q.y + dy, z);
      if (i) for (let e = 0; e < 4; e++) { const a = (i - 1) * 4 + e, b = (i - 1) * 4 + ((e + 1) % 4); ix.push(a, b, a + 4, b, b + 4, a + 4); }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    copper.side = T.DoubleSide;
    const m = new T.Mesh(g, copper);
    world.add(m);
    return m;
  });
  const N = 150;
  const RUST = 170;
  const dots = k.dots(N + RUST);
  const tags = [k.tag("quiet"), k.tag("quiet"), k.tag("on")];
  tags[0].text("Pin 7"); tags[0].set(-1.8, 0.36, 0);
  tags[1].text("Spring contact"); tags[1].set(1.9, 0.82, 0);
  const tug = [0, 0];
  let gap = 0;
  let wear = 0;

  return {
    view: { yaw: 0.45, pitch: 0.3, dist: 6.6, look: [0.1, 0, 0], swing: 0.14, wide: 1.5 },
    frame(d, dt, time) {
      gap = ease(gap, d.gap, dt, 16);
      wear = ease(wear, d.wear, dt, 3);
      const buzz = k.calm ? 0 : d.shake * 0.02 * Math.sin(time * 47);
      tug[0] = ease(tug[0], d.pull?.[0] ?? 0, dt, 22);
      tug[1] = ease(tug[1], d.pull?.[1] ?? 0, dt, 22);
      male.position.set(buzz * 1.6 + tug[0], buzz + tug[1] * 0.4, 0);
      male.rotation.z = tug[1] * 0.22;
      blades[0].position.y = gap * 0.17;
      blades[1].position.y = -gap * 0.17;
      const flow = gap < 0.5;
      for (let i = 0; i < N; i++) {
        const u = (i / N + time * 0.16) % 1;
        const x = -2.4 + u * 5;
        const side = i % 2 ? 1 : -1;
        const past = x > -0.1;
        const y = past ? side * (0.17 + Math.max(0, Math.min(0.29, (x + 0.1) * 0.19))) : side * 0.11;
        dots.at.set([x, y + buzz, Math.sin(i * 7.7) * 0.28], i * 3);
        dots.paint(i, rgb(flow ? ink.brand : ink.bad));
        dots.size[i] = 0.42;
        dots.fade[i] = past && !flow ? 0 : 0.95;
      }
      for (let i = 0; i < RUST; i++) {
        const q = N + i;
        const a = Math.sin(i * 12.9) * 43758.5;
        const b = Math.sin(i * 78.2) * 12345.6;
        const s = i % 2 ? 1 : -1;
        dots.at.set([-0.1 + (a - Math.floor(a) - 0.5) * 0.75, s * (0.125 + gap * 0.02), (b - Math.floor(b) - 0.5) * 0.58], q * 3);
        dots.paint(q, [0.42, 0.2, 0.1]);
        dots.size[q] = 0.55;
        dots.fade[q] = i / RUST < wear ? 0.95 : 0;
      }
      tags[2].text(flow ? "Contact" : "No contact");
      tags[2].tone(flow ? "good" : "bad");
      tags[2].set(-0.1, -0.62, 0.3);
      dots.push();
    },
  };
};
export default pin;
