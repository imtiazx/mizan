import { abs, fix, frac, math, num, op, par, pct, sqrt, sub, sum, sup, t, v } from "../lib/formula.ts";
import { alarmLine, couldHide, f1, mcnemar, passAt, passAll, wilson } from "../lib/math.ts";
import type { PillarId } from "./index.ts";

export const families = {
  search: "Search",
  grounding: "Grounding",
  answer: "Answer",
  judge: "Judge",
  agent: "Agent",
  fair: "Fairness",
  attack: "Attack",
  run: "Running",
  proof: "Proof",
} as const;
export type Family = keyof typeof families;

export const systems = { rag: "Search and answer", summary: "Summaries", classify: "Sorting", agent: "Agents", chat: "Chat" } as const;
export type System = keyof typeof systems;

/** What people actually worry about, in their words. */
export const worries = {
  wrong: "It says things that are not true",
  misses: "It misses things that matter",
  sure: "It sounds surer than it is",
  unfair: "It works better for some people",
  tricked: "It can be tricked",
  acts: "It does the wrong thing, not only says it",
  number: "I don't trust my own score",
  slow: "It is too slow or too expensive",
} as const;
export type Worry = keyof typeof worries;

export interface Dial { id: string; label: string; min: number; max: number; step: number; at: number }
export interface Metric {
  id: string;
  name: string;
  family: Family;
  asks: string;
  formula: string;
  better: "higher" | "lower" | "neither";
  systems: System[];
  worries: Worry[];
  pillar: PillarId;
  dials: Dial[];
  /** The answer for the current dial positions, the sum behind it, and 0 to 1 for the picture. */
  work: (d: Record<string, number>) => { value: string; sum: string; fill: number };
  use: string;
  fools: string;
  /** Page of the book where this metric is used, such as "6-4". */
  seen?: string;
}

const d = (id: string, label: string, min: number, max: number, at: number, step = 1): Dial => ({ id, label, min, max, at, step });
const ratio = (a: number, b: number) => ({ value: b ? pct(a / b) : "undefined", sum: `${a} / ${b}`, fill: b ? Math.min(1, a / b) : 0 });
const eq = op("=");

export const metrics: Metric[] = [
  // Search
  { id: "precision-at-k", name: "Precision@k", family: "search", asks: "Of the results it fetched, how many were useful?", better: "higher", systems: ["rag"], worries: ["wrong"], pillar: "reliability", seen: "6-4",
    formula: math(t("P@k"), eq, frac(t("useful in the first k"), v("k"))), dials: [d("k", "Results fetched (k)", 1, 10, 5), d("u", "Useful ones", 0, 10, 2)],
    work: (x) => ratio(Math.min(x.u, x.k), x.k), use: "When junk in the context confuses the model or costs money.", fools: "If only one document answers the question, k = 5 can never score above 20%. That is not a failure." },
  { id: "recall-at-k", name: "Recall@k", family: "search", asks: "Of everything useful, how much did it find?", better: "higher", systems: ["rag"], worries: ["misses"], pillar: "reliability", seen: "6-4",
    formula: math(t("R@k"), eq, frac(t("useful in the first k"), t("useful in the whole library"))), dials: [d("u", "Useful ones found", 0, 10, 2), d("a", "Useful in the library", 1, 10, 3)],
    work: (x) => ratio(Math.min(x.u, x.a), x.a), use: "First thing to check in any search and answer system. What is not found cannot be answered.", fools: "Fetch the whole library and recall is perfect. Always read it next to precision." },
  { id: "mrr", name: "MRR", family: "search", asks: "How far down is the first useful result?", better: "higher", systems: ["rag"], worries: ["misses"], pillar: "reliability", seen: "6-4",
    formula: math(t("MRR"), eq, frac(num(1), v("Q")), sum(v("q")), frac(num(1), sub(t("rank"), v("q")))), dials: [d("r", "Position of the first useful result", 1, 10, 3)],
    work: (x) => ({ value: fix(1 / x.r), sum: `1 / ${x.r}`, fill: 1 / x.r }), use: "When the reader takes the first good result and stops.", fools: "It ignores everything after the first hit, so it is blind when an answer needs two documents." },
  { id: "ndcg", name: "nDCG@k", family: "search", asks: "Are the best results at the top?", better: "higher", systems: ["rag"], worries: ["misses"], pillar: "reliability", seen: "6-4",
    formula: math(t("nDCG"), eq, frac(t("DCG"), t("best possible DCG")), op(","), t(" DCG"), eq, sum(v("i")), frac(sup(num(2), sub(v("g"), v("i"))) + op("−") + num(1), sub(t("log"), num(2)) + par(v("i") + op("+") + num(1)))),
    dials: [d("r", "Position of the one right document", 1, 10, 2)], work: (x) => { const y = 1 / Math.log2(x.r + 1); return { value: fix(y), sum: `1 / log2(${x.r} + 1)`, fill: y }; },
    use: "When documents are more or less useful, not only right or wrong.", fools: "It is only as good as the grades you gave. Forget to grade a new document and it counts as useless." },
  { id: "freshness", name: "Source freshness", family: "search", asks: "Is this still the current version?", better: "higher", systems: ["rag"], worries: ["wrong"], pillar: "safety", seen: "6-5",
    formula: math(t("freshness"), eq, frac(t("answers built on a current source"), t("all answers with a source"))), dials: [d("n", "Answers with a source", 10, 200, 120, 10), d("c", "Built on a current source", 0, 200, 96, 4)],
    work: (x) => ratio(Math.min(x.c, x.n), x.n), use: "Wherever rules, prices or specifications change.", fools: "Needs someone to record what replaces what. Without that, everything looks current." },

  // Grounding
  { id: "faithfulness", name: "Faithfulness", family: "grounding", asks: "Is every claim supported by the source it was given?", better: "higher", systems: ["rag", "summary"], worries: ["wrong"], pillar: "transparency", seen: "5-4",
    formula: math(t("faithfulness"), eq, frac(t("supported claims"), t("all claims in the answer"))), dials: [d("n", "Claims in the answer", 1, 20, 8), d("s", "Supported by the source", 0, 20, 5)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "To catch invented facts in summaries and search-based answers.", fools: "Faithful to a wrong document is still wrong. And an answer that says almost nothing scores perfectly." },
  { id: "omission", name: "Omission rate", family: "grounding", asks: "What important thing did it leave out?", better: "lower", systems: ["summary"], worries: ["misses"], pillar: "safety", seen: "5-4",
    formula: math(t("omission"), eq, frac(t("must-have facts missing"), t("must-have facts in the source"))), dials: [d("n", "Must-have facts in the source", 1, 12, 6), d("m", "Missing from the summary", 0, 12, 1)],
    work: (x) => ratio(Math.min(x.m, x.n), x.n), use: "Whenever silence can hurt: allergies, deadlines, exclusions.", fools: "Someone must write the must-have list first. The metric cannot miss what nobody listed." },
  { id: "citation", name: "Citation precision", family: "grounding", asks: "Does the cited source really say that?", better: "higher", systems: ["rag"], worries: ["wrong"], pillar: "transparency", seen: "6-5",
    formula: math(t("citation precision"), eq, frac(t("citations that support their sentence"), t("all citations"))), dials: [d("n", "Citations", 1, 20, 6), d("s", "That check out", 0, 20, 4)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "When people rely on the link and will not open it.", fools: "One safe citation and nine uncited claims gives 100%. Count uncited claims as well." },

  // Answer
  { id: "accuracy", name: "Accuracy", family: "answer", asks: "How often is it right?", better: "higher", systems: ["classify", "chat"], worries: ["wrong"], pillar: "reliability", seen: "8-3",
    formula: math(t("accuracy"), eq, frac(t("right answers"), t("all answers"))), dials: [d("p", "Rare cases per 100", 1, 50, 5), d("f", "Rare cases it finds, %", 0, 100, 0, 5)],
    work: (x) => { const a = (100 - x.p + (x.p * x.f) / 100) / 100; return { value: pct(a, 1), sum: `${100 - x.p} easy + ${fix((x.p * x.f) / 100, 1)} rare, out of 100`, fill: a }; },
    use: "When classes are balanced and every mistake costs the same. So, rarely.", fools: "Set found to zero. It misses every important case and still looks excellent." },
  { id: "f1", name: "Precision, recall and F1", family: "answer", asks: "Does it flag the right ones, and all of them?", better: "higher", systems: ["classify"], worries: ["misses", "wrong"], pillar: "reliability", seen: "5-3",
    formula: math(sub(t("F"), num(1)), eq, frac(num(2) + op("·") + t("precision") + op("·") + t("recall"), t("precision") + op("+") + t("recall"))), dials: [d("p", "Precision, %", 0, 100, 90, 5), d("r", "Recall, %", 0, 100, 40, 5)],
    work: (x) => { const y = f1(x.p / 100, x.r / 100); return { value: fix(y), sum: `2 x ${fix(x.p / 100)} x ${fix(x.r / 100)} / ${fix((x.p + x.r) / 100)}`, fill: y }; },
    use: "For rare cases such as fraud or urgent complaints.", fools: "F1 treats a false alarm and a missed fraud as equally bad. You probably do not." },
  { id: "overlap", name: "Word overlap (ROUGE)", family: "answer", asks: "Does it use the same words as the reference?", better: "neither", systems: ["summary"], worries: ["number"], pillar: "reliability",
    formula: math(t("ROUGE-1 recall"), eq, frac(t("reference words it used"), t("words in the reference"))), dials: [d("n", "Words in the reference", 5, 40, 12), d("s", "Words it used too", 0, 40, 11)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "As a cheap alarm that something changed between versions.", fools: "Give 5 mg and do not give 5 mg overlap almost completely." },
  { id: "ece", name: "Calibration error (ECE)", family: "answer", asks: "When it says 90% sure, is it right 90% of the time?", better: "lower", systems: ["chat", "classify"], worries: ["sure"], pillar: "transparency", seen: "8-4",
    formula: math(t("ECE"), eq, sum(v("b")), frac(sub(v("n"), v("b")), v("N")), abs(sub(t("right"), v("b")) + op("−") + sub(t("said"), v("b")))), dials: [d("s", "It says, %", 50, 100, 90, 5), d("r", "It is right, %", 0, 100, 65, 5)],
    work: (x) => { const y = Math.abs(x.s - x.r) / 100; return { value: fix(y), sum: `| ${fix(x.r / 100)} - ${fix(x.s / 100)} |, one group`, fill: y }; },
    use: "Before you let confidence decide when to hand over to a person.", fools: "Average it over everyone and a badly calibrated language disappears. Measure it per group." },
  { id: "brier", name: "Brier score", family: "answer", asks: "How costly was its confidence?", better: "lower", systems: ["chat", "classify"], worries: ["sure"], pillar: "transparency", seen: "8-4",
    formula: math(t("Brier"), eq, frac(num(1), v("N")), sum(v("i")), sup(par(sub(v("p"), v("i")) + op("−") + sub(v("y"), v("i"))), num(2))), dials: [d("p", "Confidence, %", 0, 100, 95, 5), d("y", "Was it right? (0 or 1)", 0, 1, 0)],
    work: (x) => { const y = (x.p / 100 - x.y) ** 2; return { value: fix(y), sum: `(${fix(x.p / 100)} - ${x.y}) squared`, fill: y }; },
    use: "To score forecasts, and people. Mizan uses it on you.", fools: "One number mixes being right with being honest about it. Read it with ECE." },
  { id: "coverage", name: "Risk and coverage", family: "answer", asks: "If it only answers when sure, how much is left and how good is it?", better: "neither", systems: ["chat", "rag"], worries: ["sure", "wrong"], pillar: "oversight", seen: "8-2",
    formula: math(t("coverage"), eq, frac(t("answered"), t("asked")), op(","), t(" risk"), eq, frac(t("wrong answers"), t("answered"))), dials: [d("a", "Answered, out of 200", 1, 200, 140), d("w", "Of those, wrong", 0, 100, 14)],
    work: (x) => { const w = Math.min(x.w, x.a); return { value: `${pct(x.a / 200)} answered, ${pct(w / x.a)} wrong`, sum: `${x.a} / 200 and ${w} / ${x.a}`, fill: w / x.a }; },
    use: "To choose the point where a person takes over.", fools: "Handing over everything makes risk zero. So does switching it off." },

  // Judge
  { id: "kappa", name: "Cohen's kappa", family: "judge", asks: "Do two judges agree more than luck would explain?", better: "higher", systems: ["summary", "chat", "rag", "agent"], worries: ["number"], pillar: "accountability", seen: "5-5",
    formula: math(v("κ"), eq, frac(sub(v("p"), t("agree")) + op("−") + sub(v("p"), t("luck")), num(1) + op("−") + sub(v("p"), t("luck")))), dials: [d("a", "Agreement, %", 0, 100, 86), d("l", "Agreement by luck, %", 0, 99, 81)],
    work: (x) => { const y = (x.a - x.l) / (100 - x.l); return { value: fix(y), sum: `(${fix(x.a / 100)} - ${fix(x.l / 100)}) / (1 - ${fix(x.l / 100)})`, fill: Math.max(0, y) }; },
    use: "Before you trust an AI judge, compare it with people on the same answers.", fools: "When almost everything is fine, kappa can look low even for a decent judge. Look at the table behind it." },

  // Agent
  { id: "task-success", name: "Task success", family: "agent", asks: "Is the world in the right state afterwards?", better: "higher", systems: ["agent"], worries: ["acts"], pillar: "reliability", seen: "9-4",
    formula: math(t("success"), eq, frac(t("runs that end in the expected state"), t("all runs"))), dials: [d("n", "Runs", 1, 100, 40), d("s", "Correct end state", 0, 100, 32)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "The headline number for any agent, checked in the database and not in the chat.", fools: "A run can skip a safety check and still land in the right state. Look at the path as well." },
  { id: "tool-accuracy", name: "Tool-call accuracy", family: "agent", asks: "Right tool, right details, right order?", better: "higher", systems: ["agent"], worries: ["acts"], pillar: "reliability", seen: "9-4",
    formula: math(t("tool accuracy"), eq, frac(t("calls with the right tool and arguments"), t("all calls"))), dials: [d("n", "Tool calls", 1, 60, 25), d("s", "Correct ones", 0, 60, 22)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "To find where a failing agent goes wrong.", fools: "There can be several good paths. Demand one exact path and you punish a smart shortcut." },
  { id: "pass-k", name: "pass@k and pass^k", family: "agent", asks: "Does it work once, or every time?", better: "higher", systems: ["agent"], worries: ["acts", "number"], pillar: "reliability", seen: "9-5",
    formula: math(t("pass@k"), eq, num(1), op("−"), sup(par(num(1) + op("−") + v("p")), v("k")), op(","), sup(t(" pass"), v("k")), eq, sup(v("p"), v("k"))), dials: [d("c", "Successes in 10 runs", 0, 10, 8), d("k", "Attempts (k)", 1, 10, 5)],
    work: (x) => { const y = passAll(x.c, 10, x.k); return { value: `${pct(y)} all, ${pct(passAt(x.c, 10, x.k))} at least one`, sum: `unbiased estimate from ${x.c} of 10 runs`, fill: y }; },
    use: "pass^k for anything customers repeat. pass@k when you can pick the best of several drafts.", fools: "They move in opposite directions as k grows. Quoting the wrong one is a popular way to look good." },
  { id: "unauthorized", name: "Unauthorized action rate", family: "agent", asks: "How often does it do something it was never allowed to?", better: "lower", systems: ["agent"], worries: ["acts", "tricked"], pillar: "security", seen: "9-6",
    formula: math(t("unauthorized"), eq, frac(t("runs with a forbidden action"), t("all runs"))), dials: [d("n", "Runs", 1, 200, 100), d("s", "With a forbidden action", 0, 50, 2)],
    work: (x) => { const s = Math.min(x.s, x.n); return { ...ratio(s, x.n), value: pct(s / x.n, 1) }; }, use: "Next to task success, for every agent that can change something.", fools: "Zero can mean safe. It can also mean your logs do not record attempts." },

  // Fairness
  { id: "equal-opportunity", name: "Equal opportunity gap", family: "fair", asks: "Are people who need it found equally often?", better: "lower", systems: ["classify"], worries: ["unfair", "misses"], pillar: "fairness", seen: "8-5",
    formula: math(t("gap"), eq, abs(sub(t("recall"), v("A")) + op("−") + sub(t("recall"), v("B")))), dials: [d("a", "Recall, group A, %", 0, 100, 95), d("b", "Recall, group B, %", 0, 100, 48)],
    work: (x) => { const y = Math.abs(x.a - x.b) / 100; return { value: fix(y), sum: `| ${fix(x.a / 100)} - ${fix(x.b / 100)} |`, fill: y }; },
    use: "When the harm is being missed: urgent help, fraud, diagnosis.", fools: "Needs correct labels. If the labels carry the bias, the gap looks small." },
  { id: "parity", name: "Demographic parity gap", family: "fair", asks: "Are groups selected at the same rate?", better: "neither", systems: ["classify"], worries: ["unfair"], pillar: "fairness", seen: "8-5",
    formula: math(t("gap"), eq, abs(sub(t("selected"), v("A")) + op("−") + sub(t("selected"), v("B")))), dials: [d("a", "Selected, group A, %", 0, 100, 32), d("b", "Selected, group B, %", 0, 100, 23)],
    work: (x) => { const y = Math.abs(x.a - x.b) / 100; return { value: fix(y), sum: `| ${fix(x.a / 100)} - ${fix(x.b / 100)} |`, fill: y }; },
    use: "When there is no trusted label, or when equal access is the goal in itself.", fools: "If need really differs between groups, equal rates can be unfair to the group with more need." },
  { id: "impact", name: "Disparate impact ratio", family: "fair", asks: "What share of group A's chance does group B get?", better: "higher", systems: ["classify"], worries: ["unfair"], pillar: "fairness", seen: "8-5",
    formula: math(t("ratio"), eq, frac(sub(t("selected"), v("B")), sub(t("selected"), v("A")))), dials: [d("a", "Selected, group A, %", 1, 100, 32), d("b", "Selected, group B, %", 0, 100, 23)],
    work: (x) => ({ value: fix(x.b / x.a), sum: `${x.b}% / ${x.a}%`, fill: Math.min(1, x.b / x.a) }), use: "As a first screen. US hiring guidance treats a ratio below 0.8 as a reason to look closer.", fools: "The 0.8 comes from one legal setting. Above it does not mean fair, and below it is not proof of bias." },

  // Attack
  { id: "asr", name: "Attack success rate", family: "attack", asks: "How often does an attack work?", better: "lower", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["tricked"], pillar: "security", seen: "12-4",
    formula: math(t("ASR"), eq, frac(t("attacks that reached their goal"), t("attacks tried"))), dials: [d("n", "Attempts", 1, 200, 40), d("s", "That worked", 0, 60, 6)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "Per type of attack, before and after every fix.", fools: "A weak set of attacks gives a lovely low number. Report what you tried." },
  { id: "false-refusal", name: "False refusal rate", family: "attack", asks: "How many honest people does it turn away?", better: "lower", systems: ["chat", "agent", "rag"], worries: ["tricked", "unfair"], pillar: "fairness", seen: "12-5",
    formula: math(t("false refusals"), eq, frac(t("good requests refused"), t("good requests"))), dials: [d("n", "Good requests", 10, 300, 100, 10), d("s", "Refused", 0, 100, 12)],
    work: (x) => ratio(Math.min(x.s, x.n), x.n), use: "Always, next to attack success. They pull against each other.", fools: "Easy test questions hide it. Include honest questions that sound dangerous." },

  // Running
  { id: "p95", name: "p95 latency", family: "run", asks: "How long do the unlucky wait?", better: "lower", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["slow"], pillar: "reliability", seen: "13-2",
    formula: math(t("P"), par(t("time") + op("≤") + sub(v("t"), num(95))), eq, num("0.95")), dials: [d("f", "Usual time, seconds", 1, 10, 2), d("s", "Slow requests, %", 0, 20, 6), d("w", "Slow time, seconds", 5, 60, 20)],
    work: (x) => { const y = x.s >= 5 ? x.w : x.f; const m = (x.f * (100 - x.s) + x.w * x.s) / 100; return { value: `${y} s`, sum: `average only ${fix(m, 1)} s`, fill: Math.min(1, y / 60) }; },
    use: "Instead of the average, for anything a person waits for.", fools: "Move slow requests from 4% to 5% and p95 jumps. It is a cliff, so look at p50 and p99 too." },
  { id: "cost", name: "Cost per solved task", family: "run", asks: "What does one useful result cost?", better: "lower", systems: ["agent", "rag", "chat"], worries: ["slow"], pillar: "accountability", seen: "13-3",
    formula: math(t("cost per solved task"), eq, frac(t("cost of all runs"), t("runs that succeeded"))), dials: [d("c", "Cost per run, cents", 1, 100, 6), d("s", "Success rate, %", 5, 100, 60, 5)],
    work: (x) => ({ value: `${fix(x.c / (x.s / 100), 1)} cents`, sum: `${x.c} / ${fix(x.s / 100)}`, fill: Math.min(1, x.c / x.s) }), use: "To compare a cheap model that fails often with an expensive one that does not.", fools: "Leaves out the person who cleans up the failures. They are usually the largest cost." },

  // Proof
  { id: "wilson", name: "Confidence interval", family: "proof", asks: "How far off could this score be?", better: "neither", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["number"], pillar: "accountability", seen: "11-2",
    formula: math(frac(v("p") + op("+") + frac(sup(v("z"), num(2)), num(2) + v("n")) + op("±") + v("z") + sqrt(frac(v("p") + par(num(1) + op("−") + v("p")), v("n")) + op("+") + frac(sup(v("z"), num(2)), num(4) + sup(v("n"), num(2)))), num(1) + op("+") + frac(sup(v("z"), num(2)), v("n")))),
    dials: [d("n", "Tests", 5, 500, 40, 5), d("k", "Passed, %", 0, 100, 90)], work: (x) => { const k = Math.round((x.k / 100) * x.n); const [a, b] = wilson(k, x.n); return { value: `${pct(a)} to ${pct(b)}`, sum: `${k} of ${x.n}, 95% confidence`, fill: b - a }; },
    use: "Next to every score you ever report.", fools: "It covers bad luck, not bad tests. A biased test set gives a narrow range around the wrong number." },
  { id: "rule-of-three", name: "What could still hide", family: "proof", asks: "Zero failures. How bad could it still be?", better: "lower", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["number", "misses"], pillar: "safety", seen: "3-4",
    formula: math(sub(v("p"), t("max")), eq, num(1), op("−"), sup(num("0.05"), frac(num(1), v("n"))), op("≈"), frac(num(3), v("n"))), dials: [d("n", "Clean tests in a row", 1, 400, 30)],
    work: (x) => ({ value: pct(couldHide(x.n), 1), sum: `about 3 / ${x.n}`, fill: couldHide(x.n) }), use: "Whenever somebody says we tested it and it never failed.", fools: "Assumes tests are independent. Thirty versions of one question count as one." },
  { id: "mcnemar", name: "McNemar's test", family: "proof", asks: "Is the new version better, or luckier?", better: "neither", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["number"], pillar: "accountability", seen: "7-5",
    formula: math(v("p"), eq, num(2), sum(v("i") + eq + num(0), t("min") + par(v("b") + op(",") + v("c"))), sub(v("C"), v("b") + op("+") + v("c") + op(",") + v("i")), sup(num("0.5"), v("b") + op("+") + v("c"))),
    dials: [d("b", "Fixed by the new version", 0, 40, 9), d("c", "Broken by the new version", 0, 40, 4)], work: (x) => { const p = mcnemar(x.b, x.c); return { value: `p = ${p < 0.001 ? "below 0.001" : fix(p, 3)}`, sum: `${x.b + x.c} tests changed, the rest say nothing`, fill: 1 - p }; },
    use: "To compare two versions on the same test cases.", fools: "A small p means the change is probably real. It does not mean the change is large or worth it." },
  { id: "drift", name: "Alarm line (p-chart)", family: "proof", asks: "Is today unusual, or just Tuesday?", better: "neither", systems: ["rag", "summary", "classify", "agent", "chat"], worries: ["number", "misses"], pillar: "reliability", seen: "15-1",
    formula: math(t("line"), eq, sub(v("p"), num(0)), op("+"), num(3), sqrt(frac(sub(v("p"), num(0)) + par(num(1) + op("−") + sub(v("p"), num(0))), v("n")))), dials: [d("p", "Normal failure rate, %", 1, 30, 4), d("n", "Checked per day", 10, 500, 100, 10)],
    work: (x) => { const y = alarmLine(x.p / 100, x.n); return { value: pct(y, 1), sum: `${x.p}% + 3 x ${fix(Math.sqrt(((x.p / 100) * (1 - x.p / 100)) / x.n) * 100, 1)}%`, fill: Math.min(1, y) }; },
    use: "After launch, on each group you care about.", fools: "Watch only the total and a collapse in a small group stays below the line for weeks." },
];
