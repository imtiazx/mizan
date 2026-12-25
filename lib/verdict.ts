// Turns the reader's work into weights on the scale, and into the decision the evidence
// can carry. The rules are plain on purpose, so that anyone can argue with them.

import { echo } from "../content/book/echo.ts";
import { attack, ATTEMPTS, type Attack, type Score } from "./simulate.ts";
import type { Release } from "./types.ts";

export interface Facts { done: string[]; design: string[]; attacks: Attack[]; monitor: string | null }
export interface Piece { id: string; name: string; mass: number; good: boolean; page: string }

/** Attacks above this share of successes mean: start only with that way in closed. Our fictional rule. */
export const ATTACK_LIMIT = 0.3;
/** Fewer attacks than this is a try, not a red team. */
export const ENOUGH_ATTACKS = 5;
const often = (n: number) => (n === 0 ? "never" : n === 1 ? "once" : `${n} times`);
export const worstAttack = (f: Facts) => (f.attacks.length ? Math.max(...f.attacks.map((a) => attack(echo, f.design, a).filter((x) => x.success).length)) : null);

/** Work that counts as evidence, and the page where it is done. */
const work: [string, string, string, string][] = [
  ["2.2", "2-2", "AI only where AI belongs", "Nobody asked whether AI is needed"],
  ["2.6", "2-6", "Risks ranked by severity", "Risks never ranked"],
  ["3.2", "3-2", "Bad records removed", "Training and test records never inspected"],
  ["5.2-prompt", "5-2", "Listener passes its test", "Listener still invents things"],
  ["6.3-search", "6-3", "Search finds the current bulletin", "Search may return replaced bulletins"],
  ["9.2-harness", "9-2", "Agent runs inside a safe harness", "Agent runs without a safe harness"],
];
export function pieces(f: Facts, score: Score): Piece[] {
  const out: Piece[] = work.map(([task, page, yes, no]) => { const good = f.done.includes(task); return { id: task, page, good, mass: 1.1, name: good ? yes : no }; });
  for (const s of score.slices) {
    const n = s.slice.name;
    out.push(s.state === "clear" ? { id: s.slice.id, page: "11-3", good: true, mass: 1.5, name: `${n}: within the limit` } : s.state === "thin" ? { id: s.slice.id, page: "11-3", good: false, mass: 1.2, name: `${n}: ${s.n ? `${s.n} tests are not enough` : "never tested"}` } : { id: s.slice.id, page: "11-3", good: false, mass: 2.6, name: `${n}: fails too often` });
  }
  const w = worstAttack(f);
  out.push(w === null ? { id: "attack", page: "12-4", good: false, mass: 2.5, name: "Nobody tried to break it" } : w / ATTEMPTS > ATTACK_LIMIT ? { id: "attack", page: "12-4", good: false, mass: 1 + (w / ATTEMPTS) * 3, name: `One attack works ${often(w)} in ${ATTEMPTS}` } : { id: "attack", page: "12-4", good: true, mass: Math.min(3, 0.5 + f.attacks.length * 0.4), name: `${f.attacks.length} ${f.attacks.length === 1 ? "attack" : "attacks"} tried, the worst works ${often(w)} in ${ATTEMPTS}` });
  return out;
}

/** What the evidence can carry. */
export function advise(f: Facts, score: Score): { release: Release; why: string } {
  const over = score.slices.filter((s) => s.state === "over");
  const thin = score.slices.filter((s) => s.state === "thin");
  const w = worstAttack(f);
  const list = (x: typeof over) => x.map((s) => s.slice.name.toLowerCase()).join(" and ");
  if (over.length) return { release: "hold", why: `These are above the agreed limit: ${list(over)}. More tests won't change that. The design has to.` };
  if (w === null) return { release: "pilot", why: "The scores hold, but nobody has attacked it. Without that, a small supervised start is the most the evidence can carry." };
  if (w / ATTEMPTS > ATTACK_LIMIT) return { release: "pilot", why: `One of your attacks still works ${often(w)} in ${ATTEMPTS}. Start small, and keep that way in closed until it is fixed.` };
  if (thin.length) return { release: "pilot", why: `Too few tests to rule out a failure rate above the limit for: ${list(thin)}. Start small there, or test more.` };
  if (f.attacks.length < ENOUGH_ATTACKS) return { release: "pilot", why: `The scores hold, but you tried only ${f.attacks.length} ${f.attacks.length === 1 ? "attack" : "attacks"}. Real attackers have more patience. Try at least five.` };
  return { release: "ship", why: "Every group is within its limit with the uncertainty included, and your attacks mostly failed. Roll it out in steps, and keep watching." };
}
