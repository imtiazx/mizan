// Writes the reader's project as a plain text report they can keep.

import { chapters } from "@/content/book";
import { echo } from "@/content/book/echo";
import { allTasks, progress } from "@/lib/book";
import { attack, ATTEMPTS, evaluate, lineup } from "@/lib/simulate";
import { advise, pieces } from "@/lib/verdict";
import type { Saved } from "./state";

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const names = { ship: "Roll it out", pilot: "Start small", hold: "Not yet" };

export function report(s: Saved, notes = ""): string {
  const score = evaluate(echo, s.design, s.alloc);
  const say = advise(s, score);
  const p = progress(chapters, s.read, s.done);
  const first = Object.values(s.first);
  const written = chapters.flatMap((c) => c.pages.flatMap((q) => allTasks(q))).filter((b) => b.k === "write").flatMap((b) => { const a = s.ans[b.id] as { v?: string } | undefined; return a?.v && b.k === "write" ? [`### ${b.ask}`, a.v, ""] : []; });
  return [
    "# Project report: Echo, Veldt Motors", "",
    "Made with Mizan, https://imtiazx.com/lab/mizan. The company, the data and the AI system are fictional and simulated. Not evidence about any real product.", "",
    `Book completed: ${pct(p.share)}. Right at the first try: ${first.filter(Boolean).length} of ${first.length}.`, "",
    "## Decision", `- Signed: ${s.release ? names[s.release] : "no decision made"}`, `- What the evidence can carry: ${names[say.release]}. ${say.why}`, "",
    "## Controls", ...(s.design.length ? lineup(echo, s.design).map((k) => `- ${k.name}: ${k.what}`) : ["- None"]), "",
    "## Test results", "| Group | Share | Failed | 95% range | Limit |", "| --- | --- | --- | --- | --- |",
    ...score.slices.map((x) => `| ${x.slice.name} | ${pct(x.slice.share)} | ${x.k} of ${x.n} | ${pct(x.low)} to ${pct(x.high)} | ${pct(x.slice.limit)} |`), "",
    "## Attacks", ...(s.attacks.length ? s.attacks.map((a) => `- ${[echo.goals.find((x) => x.id === a.goal), echo.carriers.find((x) => x.id === a.carrier), echo.disguises.find((x) => x.id === a.disguise)].map((x) => x!.name).join(" / ")}: worked ${attack(echo, s.design, a).filter((x) => x.success).length} of ${ATTEMPTS}`) : ["- None tried"]), "",
    "## On the scale", ...pieces(s, score).map((x) => `- ${x.good ? "Evidence" : "Doubt"}: ${x.name}`), "",
    ...(notes ? ["# My notes", "", notes] : []),
    ...(written.length ? ["## In my own words", "", ...written] : []),
  ].join("\n");
}
