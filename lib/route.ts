// Finds a clean way for an arrow from one box to another: straight lines, round corners,
// and an end that always meets the border of the box at a right angle.
// Everything is in pixels, so boxes and arrows can never drift apart.

export interface Box { x: number; y: number; w: number; h: number }
type Side = "l" | "r" | "t" | "b";
export interface Way { d: string; end: [number, number]; side: Side; points: [number, number][] }

const R = 9;
/** Room for the arrowhead between the end of the line and the box. */
export const TIP = 7;

/** A line through the points, with rounded corners. */
export function rounded(ps: [number, number][], r = R) {
  let d = `M${ps[0][0]} ${ps[0][1]}`;
  for (let i = 1; i < ps.length; i++) {
    const [x, y] = ps[i];
    const next = ps[i + 1];
    if (!next) { d += `L${x} ${y}`; break; }
    const [px, py] = ps[i - 1];
    const a = Math.hypot(x - px, y - py), b = Math.hypot(next[0] - x, next[1] - y);
    const k = Math.min(r, a / 2, b / 2);
    if (k < 1) { d += `L${x} ${y}`; continue; }
    d += `L${x - ((x - px) / a) * k} ${y - ((y - py) / a) * k}Q${x} ${y} ${x + ((next[0] - x) / b) * k} ${y + ((next[1] - y) / b) * k}`;
  }
  return d;
}

function sides(a: Box, b: Box, all: Box[]): [Side, Side] {
  const right = b.x - (a.x + a.w), left = a.x - (b.x + b.w);
  const below = b.y - (a.y + a.h), above = a.y - (b.y + b.h);
  const gx = Math.max(right, left), gy = Math.max(below, above);
  const ahead = right >= left;
  if (gy < 12 && gx >= 14) {
    // Side by side. If another box stands in between, go around the top.
    const y = (Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2;
    const from = ahead ? a.x + a.w : b.x + b.w, to = ahead ? b.x : a.x;
    if (all.some((c) => c !== a && c !== b && c.x < to && c.x + c.w > from && c.y < y && c.y + c.h > y)) return ["t", "t"];
    return ahead ? ["r", "l"] : ["l", "r"];
  }
  // Far apart in both directions: use the gap between the columns, so no row is crossed.
  if (gy > 70 && gx >= 14) return ahead ? ["r", "l"] : ["l", "r"];
  return below >= above ? ["b", "t"] : ["t", "b"];
}

/** Ways for all arrows at once, so that arrows sharing a side get their own place on it.
 * `avoid` holds the heights of lines that no arrow should run along. */
export function route(boxes: Box[], edges: [number, number][], avoid: number[] = []): Way[] {
  const plan = edges.map(([i, j]) => ({ i, j, s: sides(boxes[i], boxes[j], boxes) }));
  const spot = (n: number, side: Side, e: number, out: boolean): [number, number] => {
    const b = boxes[n];
    const flat = side === "t" || side === "b";
    const other = (q: (typeof plan)[number], o: boolean) => { const z = boxes[o ? q.j : q.i]; return flat ? z.x + z.w / 2 : z.y + z.h / 2; };
    const mine = plan.flatMap((q, k) => [q.i === n && q.s[0] === side ? { k, out: true, at: other(q, true) } : null, q.j === n && q.s[1] === side ? { k, out: false, at: other(q, false) } : null]).filter((x) => x !== null).sort((x, y) => x.at - y.at || x.k - y.k);
    const len = flat ? b.w : b.h;
    const step = Math.min(26, (len - 20) / Math.max(1, mine.length));
    const off = (mine.findIndex((x) => x.k === e && x.out === out) - (mine.length - 1) / 2) * step;
    if (flat) return [b.x + b.w / 2 + off, side === "t" ? b.y : b.y + b.h];
    return [side === "l" ? b.x : b.x + b.w, b.y + b.h / 2 + off];
  };
  // Horizontal runs in the same gap between two rows get different heights.
  const used: { y: number; from: number; to: number }[] = [];
  return plan.map(({ i, j, s }, e) => {
    const p = spot(i, s[0], e, true), q = spot(j, s[1], e, false);
    const push = s[1] === "l" ? [-TIP, 0] : s[1] === "r" ? [TIP, 0] : s[1] === "t" ? [0, -TIP] : [0, TIP];
    const z: [number, number] = [q[0] + push[0], q[1] + push[1]];
    let ps: [number, number][];
    if (s[0] === "t" && s[1] === "t") {
      const y = Math.max(5, Math.min(p[1], q[1]) - 18);
      ps = [p, [p[0], y], [z[0], y], z];
    } else if (s[0] === "l" || s[0] === "r") {
      const m = (p[0] + z[0]) / 2;
      ps = Math.abs(p[1] - z[1]) < 6 ? [p, [z[0], p[1]]] : [p, [m, p[1]], [m, z[1]], z];
    } else {
      let m = (p[1] + z[1]) / 2;
      if (Math.abs(p[0] - z[0]) < 6) ps = [p, [p[0], z[1]]];
      else {
        const from = Math.min(p[0], z[0]) - 4, to = Math.max(p[0], z[0]) + 4;
        const room = Math.max(0, Math.abs(z[1] - p[1]) / 2 - 7);
        for (const o of [0, 9, -9, 14, -14, 18, -18]) {
          if (Math.abs(o) > room) continue;
          if (avoid.some((a) => Math.abs(a - m - o) < 9)) continue;
          if (!used.some((u) => Math.abs(u.y - (m + o)) < 7 && u.from < to && u.to > from)) { m += o; break; }
        }
        used.push({ y: m, from, to });
        ps = [p, [p[0], m], [z[0], m], z];
      }
    }
    const end = ps[ps.length - 1];
    return { d: rounded(ps), end, side: s[1], points: ps };
  });
}
/** The arrowhead: a small filled triangle whose point touches the box. */
export function head({ end: [x, y], side }: Pick<Way, "end" | "side">) {
  const w = 4;
  if (side === "l") return `M${x + TIP} ${y}L${x} ${y - w}V${y + w}Z`;
  if (side === "r") return `M${x - TIP} ${y}L${x} ${y - w}V${y + w}Z`;
  if (side === "t") return `M${x} ${y + TIP}L${x - w} ${y}H${x + w}Z`;
  return `M${x} ${y - TIP}L${x - w} ${y}H${x + w}Z`;
}
