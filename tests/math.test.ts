// Run with: npm test
// Expected values were worked out by hand or with scipy and scikit-learn.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as m from "../lib/math.ts";

const near = (a: number, b: number, tol = 1e-3) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);

test("Wilson interval matches the published formula", () => {
  const [lo, hi] = m.wilson(36, 40);
  near(lo, 0.7695); near(hi, 0.9604);
  near(m.wilson(0, 40)[1], 0.0876);
  assert.deepEqual(m.wilson(0, 0), [0, 1]);
});
test("clean tests still leave room for faults, about 3 / n", () => {
  near(m.couldHide(30), 0.095, 0.001);
  near(m.couldHide(300), 0.00994, 0.0001);
  near(m.chanceToCatch(0.03, 100), 0.9524);
});
test("ranking scores", () => {
  const g = [0, 2, 1];
  near(m.precisionAt(g, 3), 2 / 3); near(m.recallAt(g, 2, 2), 0.5); near(m.reciprocalRank(g), 0.5);
  near(m.ndcgAt(g, 3, [2, 1]), (3 / Math.log2(3) + 1 / 2) / (3 + 1 / Math.log2(3)));
  assert.equal(m.ndcgAt([0, 0], 2, []), 0);
});
test("kappa removes luck", () => {
  near(m.kappa([[20, 5], [10, 15]]).kappa, 0.4);
  const lazy = m.kappa([[90, 0], [10, 0]]);
  near(lazy.agree, 0.9); near(lazy.kappa, 0);
});
test("calibration", () => {
  const rows = [{ conf: 0.9, right: true }, { conf: 0.9, right: false }];
  near(m.ece(m.bins(rows, 5, 0.5)), 0.4); near(m.brier(rows), (0.01 + 0.81) / 2);
  assert.equal(m.bins([{ conf: 1, right: true }], 5, 0.5)[4].n, 1);
});
test("pass@k goes up and pass^k goes down", () => {
  near(m.passAt(8, 10, 1), 0.8); near(m.passAll(8, 10, 1), 0.8);
  near(m.passAll(8, 10, 5), 56 / 252); near(m.passAt(8, 10, 5), 1);
});
test("McNemar exact test", () => {
  near(m.mcnemar(9, 4), 0.26685); near(m.mcnemar(10, 0), 0.00195); assert.equal(m.mcnemar(0, 0), 1);
});
test("precision, recall, F1 and the alarm line", () => {
  const t = m.tally([{ truth: true, score: 0.9 }, { truth: true, score: 0.2 }, { truth: false, score: 0.8 }, { truth: false, score: 0.1 }], 0.5);
  assert.deepEqual(t, { tp: 1, fp: 1, fn: 1, tn: 1 });
  near(m.recall(t), 0.5); near(m.precision(t), 0.5); near(m.f1(0.9, 0.4), 0.5538); near(m.alarmLine(0.04, 100), 0.0988);
});
test("slices are weighted by how common they are", () => {
  const s = m.stratified([{ share: 0.9, k: 1, n: 100 }, { share: 0.1, k: 50, n: 100 }]);
  near(s.rate, 0.059);
});
