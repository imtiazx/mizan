// Builds the text of every dataset that Mizan offers for download.
import { echo } from "../content/book/echo.ts";
import { corpus, questions } from "../content/corpus.ts";
import { claims900, climates, fleet, judged, sureness, trials, TRIALS, views } from "../lib/labs.ts";
import { testPool, traffic } from "../lib/simulate.ts";

const cell = (x: unknown) => {
  const s = typeof x === "number" ? String(Math.round(x * 1e4) / 1e4) : String(x);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (head: string[], rows: unknown[][]) => [head, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";

export function files(): Record<string, string> {
  const names = ["supported", "contradicted", "not_said"];
  return {
    "requests.csv": csv(["id", "set", "group", "text"], [...testPool(echo).map((r) => [r.id, "test", r.slice, r.text]), ...traffic(echo).map((r) => [r.id, "live", r.slice, r.text])]),
    "library.csv": csv(["id", "issued", "replaced_by", "title", "text"], corpus.map((p) => [p.id, p.issued, p.replacedBy ?? "", p.title, p.text])),
    "questions.csv": csv(["question_id", "question", "rewritten", "document", "grade"], questions.flatMap((q) => Object.entries(q.grades).map(([k, g]) => [q.id, q.text, q.rewrite, k, g]))),
    "sorter.csv": csv(["id", "region", "part_is_healthy", "score", "score_after_asking"], claims900().map((x) => [x.id, ["mild", "cold"][x.region], x.truth, x.score, x.asked])),
    "judge.csv": csv(["id", "engineer", "judge", "strict_judge"], judged().map((x) => [x.id, names[x.person], names[x.judge], names[x.strict]])),
    "confidence.csv": csv(["id", "climate", "confidence", "right"], sureness().map((x) => [x.id, climates[x.climate].toLowerCase(), x.conf, x.right])),
    "trials.csv": csv(["id", ...Array.from({ length: TRIALS }, (_, i) => `try_${i + 1}`)], trials().map((x) => [x.id, ...x.wins.map((w) => (w ? 1 : 0))])),
    "fleet.csv": csv(["id", "comes_back", ...views.map((v) => v.id)], fleet().map((x) => [x.id, x.ghost, ...views.map((v) => x.tags[v.id])])),
  };
}
