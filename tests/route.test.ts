import assert from "node:assert/strict";
import { test } from "node:test";
import { maps } from "../content/book/maps.ts";
import { route, TIP, type Box } from "../lib/route.ts";

const layout = (id: string, W = 700): { boxes: Box[]; edges: [number, number][]; avoid?: number[] } => {
  const m = maps[id];
  const cols = Math.max(...m.nodes.map((n) => n.x)) + 1, rh = m.lanes ? 112 : 106, cw = W / cols, w = Math.min(172, cw - 24), h = 54;
  const boxes = m.nodes.map((n) => ({ x: (n.x + 0.5) * cw - w / 2, y: (n.y + 0.5) * rh - h / 2 + (m.lanes ? 8 : 14), w, h }));
  const at = new Map(m.nodes.map((n, i) => [n.id, i]));
  return { boxes, edges: m.edges.map(([a, b]) => [at.get(a)!, at.get(b)!]), avoid: m.lanes?.map((_, i) => i * rh) };
};
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;

for (const id of Object.keys(maps)) test(`arrows of "${id}" touch their boxes and cross none`, () => {
  const { boxes, edges, avoid } = layout(id);
  route(boxes, edges, avoid).forEach((w, e) => {
    const [a, b] = [boxes[edges[e][0]], boxes[edges[e][1]]];
    const on = ([x, y]: [number, number], q: Box) => ((near(x, q.x) || near(x, q.x + q.w)) && y >= q.y && y <= q.y + q.h) || ((near(y, q.y) || near(y, q.y + q.h)) && x >= q.x && x <= q.x + q.w);
    const [x, y] = w.end;
    const tip: [number, number] = w.side === "l" ? [x + TIP, y] : w.side === "r" ? [x - TIP, y] : w.side === "t" ? [x, y + TIP] : [x, y - TIP];
    assert.ok(on(w.points[0], a), `arrow ${e} does not start on its box`);
    assert.ok(on(tip, b), `arrow ${e} does not end on its box`);
    // Every piece is straight up, down or across, so the head always sits square.
    for (let i = 1; i < w.points.length; i++) {
      const [p, q] = [w.points[i - 1], w.points[i]];
      assert.ok(near(p[0], q[0]) || near(p[1], q[1]), `arrow ${e} is slanted`);
      boxes.forEach((c) => { if (c === a || c === b) return; const inside = Math.max(p[0], q[0]) > c.x + 1 && Math.min(p[0], q[0]) < c.x + c.w - 1 && Math.max(p[1], q[1]) > c.y + 1 && Math.min(p[1], q[1]) < c.y + c.h - 1; assert.ok(!inside, `arrow ${e} runs through a box`); });
    }
  });
});
