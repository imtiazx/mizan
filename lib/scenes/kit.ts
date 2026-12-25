// The part every 3D scene shares: camera, light, dragging, labels and dots.
// A scene file only says what to build and what to do on each frame.

import type * as Three from "three";

export type T3 = typeof Three;
export const ink = { cream: "#fff1e8", brand: "#ff8a3d", good: "#74dcc3", bad: "#ff4f6d", dim: "#8a6d60", deep: "#3a2620" } as const;
export const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export interface Tag { set(x: number, y: number, z: number): void; text(s: string): void; tone(s: string): void; show(on: boolean): void }
export interface Dots { at: Float32Array; tint: Float32Array; size: Float32Array; fade: Float32Array; push(): void; paint(i: number, c: [number, number, number]): void }
export interface View { yaw: number; pitch: number; dist: number; look?: [number, number, number]; swing?: number; wide?: number }
export interface Kit {
  T: T3;
  scene: Three.Scene;
  /** Everything in here turns when the visitor drags. */
  world: Three.Group;
  camera: Three.PerspectiveCamera;
  gl: Three.WebGLRenderer;
  calm: boolean;
  tag(tone?: string): Tag;
  dots(n: number): Dots;
  glass(color: string, opacity?: number): Three.MeshBasicMaterial;
  line(color: string, opacity?: number): Three.LineBasicMaterial;
  /** True on a phone-sized scene. */
  small(): boolean;
}
export interface Show<P> {
  view: View;
  /** Called every frame with the newest data. `fresh` is true when it just changed. */
  frame(data: P, dt: number, time: number, fresh: boolean): void;
  /** Called when the visitor taps. Returns what was hit, if anything. */
  tap?(ray: Three.Raycaster): unknown;
}
export type Maker<P> = (kit: Kit) => Show<P>;

const weights: Record<string, number> = { on: 4, demo: 4, bad: 3, good: 2, gate: 2, num: 1, "": 1 };
const weight = (el: HTMLElement) => weights[el.dataset.tone ?? ""] ?? 0;

/** Moves a value toward a target, equally fast on slow and quick screens. */
export const ease = (now: number, to: number, dt: number, speed = 6) => now + (to - now) * (1 - Math.exp(-dt * speed));

export function startShow<P>(T: T3, box: HTMLElement, make: Maker<P>, read: () => P, opts: { soft: boolean; still?: boolean; onTap?: (hit: unknown) => void; onNear?: (i: number) => void }) {
  const canvas = document.createElement("canvas");
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: !opts.soft, powerPreference: "high-performance" });
  box.prepend(canvas);
  const tags = document.createElement("div");
  tags.className = "mz-tags";
  tags.setAttribute("aria-hidden", "true");
  box.append(tags);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new T.Scene();
  const world = new T.Group();
  scene.add(world);
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  const labels: { el: HTMLElement; at: Three.Vector3; on: boolean }[] = [];
  const clouds: Three.Points[] = [];

  const kit: Kit = {
    T, scene, world, camera, gl, calm,
    small: () => box.clientWidth < 600,
    tag(tone = "") {
      const el = document.createElement("span");
      el.dataset.tone = tone;
      tags.append(el);
      const l = { el, at: new T.Vector3(), on: true };
      labels.push(l);
      return {
        set: (x, y, z) => void l.at.set(x, y, z),
        text: (s) => { if (el.textContent !== s) el.textContent = s; },
        tone: (s) => { if (el.dataset.tone !== s) el.dataset.tone = s; },
        show: (on) => void (l.on = on),
      };
    },
    dots(n) {
      const at = new Float32Array(n * 3);
      const tint = new Float32Array(n * 3).fill(1);
      const size = new Float32Array(n).fill(1);
      const fade = new Float32Array(n).fill(1);
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(at, 3));
      g.setAttribute("tint", new T.BufferAttribute(tint, 3));
      g.setAttribute("size", new T.BufferAttribute(size, 1));
      g.setAttribute("fade", new T.BufferAttribute(fade, 1));
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { px: { value: 1 }, mouse: { value: new T.Vector3(0, 0, 0) }, wide: { value: 1 } },
        vertexShader: `attribute vec3 tint; attribute float size, fade; uniform float px, wide; uniform vec3 mouse; varying vec4 c;
          void main(){ c = vec4(tint, fade); vec4 p = modelViewMatrix * vec4(position, 1.); vec4 s = projectionMatrix * p;
          // Dots near the pointer light up and make room for it.
          vec2 d = s.xy / s.w - mouse.xy; d.x *= wide; float n = mouse.z * exp(-dot(d, d) * 16.);
          s.xy += normalize(d + 1e-4) * vec2(1. / wide, 1.) * n * .035 * s.w; c.a = min(1., c.a * (1. + n * 1.6));
          gl_Position = s; gl_PointSize = size * px / -p.z * (1. + n * .55); }`,
        fragmentShader: `varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.;
          float core = smoothstep(.56, .42, d); float halo = pow(max(0., 1. - d), 2.2) * .5;
          float a = c.a * max(core, halo); if (a < .01) discard;
          float lit = 1. - .35 * smoothstep(0., .5, length(gl_PointCoord - vec2(.42, .4)));
          gl_FragColor = vec4(c.rgb * mix(1., lit, core), a); }`,
      });
      const p = new T.Points(g, m);
      p.frustumCulled = false;
      world.add(p);
      clouds.push(p);
      return {
        at, tint, size, fade,
        push: () => { for (const k of ["position", "tint", "size", "fade"]) g.attributes[k].needsUpdate = true; },
        paint: (i, c) => { tint[i * 3] = c[0]; tint[i * 3 + 1] = c[1]; tint[i * 3 + 2] = c[2]; },
      };
    },
    glass: (color, opacity = 0.14) => new T.MeshBasicMaterial({ color, transparent: true, opacity, side: T.DoubleSide, depthWrite: false }),
    line: (color, opacity = 0.5) => new T.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  };

  const show = make(kit);
  const v = show.view;
  const look = new T.Vector3(...(v.look ?? [0, 0, 0]));
  let yaw = 0;
  let pitch = 0;
  let spin = 0;
  let w = 1;
  let h = 1;
  let last = 0;
  let raf = 0;
  let seen = false;
  let time = 0;
  let old: P | undefined;
  let drag: { x: number; y: number; far: number; id: number; touch: boolean } | null = null;
  const p = new T.Vector3();
  // Where the pointer is, from -1 to 1. z says how present it is.
  const mouse = new T.Vector3();
  let hover = 0;
  let tiltX = 0;
  let tiltY = 0;
  let near = -1;

  const draw = (dt: number) => {
    time += calm ? 0 : dt;
    const data = read();
    const fresh = data !== old;
    old = data;
    // With reduced motion on, everything jumps straight to where it belongs.
    show.frame(data, calm ? 10 : dt, time, fresh);
    if (!drag) {
      yaw += spin * dt;
      spin *= Math.exp(-dt * 2.4);
      if (Math.abs(spin) < 0.02) { yaw = ease(yaw, 0, dt, 0.7); pitch = ease(pitch, 0, dt, 0.7); }
    }
    mouse.z = ease(mouse.z, hover, dt, 6);
    tiltX = ease(tiltX, calm ? 0 : mouse.x * hover * 0.14, dt, 3);
    tiltY = ease(tiltY, calm ? 0 : -mouse.y * hover * 0.07, dt, 3);
    const a = v.yaw + yaw + tiltX + (calm ? 0 : Math.sin(time * 0.35) * (v.swing ?? 0.12));
    const b = Math.max(-0.1, Math.min(1.45, v.pitch + pitch + tiltY));
    const far = v.dist * Math.max(1, (v.wide ?? 1.5) / (w / h));
    camera.position.set(look.x + Math.sin(a) * Math.cos(b) * far, look.y + Math.sin(b) * far, look.z + Math.cos(a) * Math.cos(b) * far);
    camera.lookAt(look);
    const px = (h * gl.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (const c of clouds) {
      const u = (c.material as Three.ShaderMaterial).uniforms;
      u.px.value = px * 0.12;
      u.wide.value = w / h;
      u.mouse.value.copy(mouse);
    }
    gl.render(scene, camera);
    // Labels never cover each other. The highlighted one is placed first and wins.
    const taken: [number, number, number][] = [];
    for (const l of [...labels].sort((x, y) => weight(y.el) - weight(x.el))) {
      p.copy(l.at).project(camera);
      let on = l.on && p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1;
      if (on) {
        const half = l.el.offsetWidth / 2 + 4;
        const x = Math.max(half, Math.min(w - half, ((p.x + 1) / 2) * w));
        const y = ((1 - p.y) / 2) * h;
        if (taken.some(([tx, ty, tw]) => Math.abs(tx - x) < tw + half - 2 && Math.abs(ty - y) < 17)) on = false;
        else taken.push([x, y, half]);
        l.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
      l.el.style.opacity = on ? "1" : "0";
    }
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    // Without a graphics card, twelve frames a second is kinder than sixty.
    if (opts.soft && now - last < 80) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(opts.soft ? Math.max(dt, 0.05) : dt);
  };
  const wake = () => {
    cancelAnimationFrame(raf);
    if (!seen || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const size = new ResizeObserver(() => {
    w = Math.max(1, box.clientWidth);
    h = Math.max(1, box.clientHeight);
    gl.setPixelRatio(opts.soft ? 1 : Math.min(1.75, devicePixelRatio || 1));
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(0);
  });
  size.observe(box);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: "80px" });
  io.observe(box);
  document.addEventListener("visibilitychange", wake);

  const ray = new T.Raycaster();
  const down = (e: PointerEvent) => {
    if (opts.still) return;
    drag = { x: e.clientX, y: e.clientY, far: 0, id: e.pointerId, touch: e.pointerType === "touch" };
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "touch") {
      const b = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      mouse.y = 1 - ((e.clientY - b.top) / b.height) * 2;
      hover = 1;
      // The label closest to the pointer plays a note, if sound is on.
      if (opts.onNear && !drag) {
        let best = -1;
        let gap = 70;
        labels.forEach((l, i) => {
          if (!l.on) return;
          p.copy(l.at).project(camera);
          const d = Math.hypot((p.x - mouse.x) * w * 0.5, (p.y - mouse.y) * h * 0.5);
          if (d < gap) { gap = d; best = i; }
        });
        if (best !== near) { near = best; if (best >= 0) opts.onNear(best); }
      }
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    yaw -= dx * 0.006;
    spin = -dx * 0.25;
    // On a phone, up and down belongs to the page.
    if (!drag.touch) pitch += dy * 0.004;
    drag = { ...drag, x: e.clientX, y: e.clientY, far: drag.far + Math.hypot(dx, dy) };
  };
  const up = (e: PointerEvent) => {
    if (drag && drag.far < 6 && e.type === "pointerup" && show.tap && opts.onTap) {
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
      const hit = show.tap(ray);
      if (hit !== undefined && hit !== null) opts.onTap(hit);
    }
    drag = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => { hover = 0; near = -1; });

  return () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", wake);
    scene.traverse((o) => {
      const m = o as Three.Mesh;
      m.geometry?.dispose();
      for (const x of [m.material].flat()) x?.dispose();
    });
    scene.environment?.dispose();
    gl.dispose();
    gl.forceContextLoss();
    canvas.remove();
    tags.remove();
  };
}
