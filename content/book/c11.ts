import { frac, math, op, row, sqrt, sup, t, v } from "../../lib/formula.ts";
import { C, F, H, L, M, MAP, N, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 11, part: "Prove", name: "The exam", line: "Five good parts don't make a good whole.",
  pages: [
    { t: "Four floors of testing", b: [
      T("You have measured each part. Now the whole of Echo gets tested, because mistakes travel. If the Listener loses “cold”, the Librarian finds the wrong bulletin, faithfully, and the Mechanic plans the wrong test, perfectly."),
      TB(["Floor", "What is tested", "How often", "Costs"], [
        ["**1. Checks**", "Formats, permissions, rules. Ordinary code tests", "At every change", "Seconds"], ["**2. Parts**", "Each part on its own set. Chapters 5 to 10", "At every change", "Minutes, some dollars"], ["**3. Whole cases**", "From phone call to final advice, 400 golden cases", "Before each release", "An hour, about $80"], ["**4. Reality**", "Shadow, pilot, real outcomes after 60 days", "Always", "Patience"],
      ], "Many cheap tests at the bottom, few expensive ones at the top. If a problem can be caught on floor 1, don't wait until floor 4."),
      S("11.1", "On which floor should this be caught?", ["1 Checks", "2 Parts", "3 Whole cases", "4 Reality"], [
        ["The summary field is empty and the app crashes", "1 Checks", "One line of code. Never spend a language model on this."],
        ["A new embedding model finds fewer bulletins", "2 Parts", "Recall@k tells you before anything is written."],
        ["The Listener writes “sometimes”, so search looks in the wrong chapter", "3 Whole cases", "Each part does its job. Only together do they fail."],
        ["Technicians read the advice and then do what they always did", "4 Reality", "No golden set will ever tell you."],
      ]),
      H("How to choose a metric"),
      T("Five questions, in this order. **What decision hangs on it? What is the worst mistake? Who could be treated worse? Can somebody cheat it? What does a system without brain score?** If you can't answer the first, you don't need the metric. The Metrics page of this lab lets you search all of them."),
    ] },
    { t: "How sure is the exam?", b: [
      T("48 of 400 tests failed. That is 12%. With 400 other cases it would have been 10% or 14%. So the honest result is a range."),
      M("Confidence interval", math(v("p"), op("±"), v("1.96"), op("×"), sqrt(frac(row(v("p"), op("("), v("1"), op("−"), v("p"), op(")")), v("n")))),
        "To avoid celebrating or panicking over luck.",
        [["p", "Failure rate you measured", "0.12"], ["n", "Number of tests", "400"], ["1.96", "Belongs to 95% confidence. For 99% it is 2.58", "The usual choice"], ["the root", "Standard error: the typical wobble if you repeated the test", "0.016"]],
        "0.12 ± 1.96 × 0.016 = 0.12 ± 0.032. So between 9% and 15%.",
        "To make the range half as wide you need **four times** as many tests, because of the root. For small numbers this formula breaks down: with 0 failures it claims a range of zero. The lab uses a better one, called the Wilson interval."),
      F("sample", "Set a true failure rate and a number of tests. One exam can mislead you. A thousand exams show how far."),
      N("11.2", "The same 12%, but in only 25 cold-weather tests. How wide is the ± now?", 12.7, 0.8, "percentage points", "Same formula, with n = 25. Root of (0.12 × 0.88 / 25).", "1.96 × 0.065 = **12.7 points**. Between 0% and 25%. You know nearly nothing about the cold. The total number of tests doesn't help a small group."),
      Q("11.2b", "Limit: 10% failures. Measured: 8%. Range: 5% to 13%. Do you pass it?", [
        ["Yes, 8 is less than 10", "You would be right most of the time, and wrong too often."],
        ["No, the range reaches above the limit. More tests, or a lower measured rate", "You must rule the limit out, not only stay under it. This rule protects users from your luck.", 1],
        ["The limit was too strict, let's say 15%", "Moving the goal after the shot is the oldest trick in the book."],
      ]),
    ] },
    { t: "The exam", b: [
      T("Here it all comes together. Your 400 tests from chapter 3 run against an Echo with the controls **you** choose. Each control costs effort, and you have 8 points. Start without any and see how bad it is. Then build."),
      L("11.3-score", "Get all five groups within their limits", "Even the unlucky end of each bar must stay left of the black mark"),
      T("Did you notice “Use a bigger model”? It costs the most, helps a little everywhere, and solves none of the five problems. In real projects it is usually the first suggestion."),
      P("The report your boss reads", "One row per group with rate, range and limit. No average in the headline. Three real failures in full text underneath. People argue with percentages. They don't argue with a sentence that Echo really wrote."),
    ] },
    { t: "Test twenty things and one will cheer", b: [
      T("A team tries 20 small prompt changes. One of them is significantly better, p = 0.04. They ship it. A month later, nothing has improved."),
      M("The chance of at least one false alarm", math(t("chance"), op("="), v("1"), op("−"), sup(row(op("("), v("1"), op("−"), v("α"), op(")")), v("m"))),
        "Each test has a small chance to be fooled by luck. With many tests, somebody gets fooled.",
        [["α", "The risk of being fooled per test", "0.05"], ["m", "How many comparisons you make", "20"]],
        "1 − 0.95²⁰ = 64%. A useless set of changes gives you a “winner” two times out of three.",
        "Repair: divide the limit by the number of tries (Bonferroni: 0.05 / 20 = 0.0025), or test the winner once more on fresh cases. The second is what I would do."),
      Q("11.4", "Which of these is the same trap in disguise?", [
        ["Looking at results every hour and stopping as soon as they look good", "Each look is a new chance for luck. Decide the end before you start.", 1],
        ["Testing each group separately with its own limit", "Also many tests, so keep it in mind. But here you look for problems, and a false alarm only costs a second look."],
        ["Running the same test twice", "Good habit, as long as you report both."],
      ]),
      C("11.4b", "Which rule should stop a release?", ["Protects users", "Few false stops", "Hard to argue with"], [
        ["The average score must rise", "One number, one arrow.", [1, 3, 3], "no", "The cold group can get much worse while the average smiles."],
        ["No group may get worse beyond chance, and every group stays within its limit", "Compared case by case with the live version.", [5, 3, 5], "pick", "Clear before the test, checked by a machine, hard to negotiate at 6 pm on a Friday."],
        ["The team looks and decides", "Experience counts.", [2, 5, 1], "fair", "Needed as well, for what numbers miss. Alone, it bends under a deadline."],
      ], "Such a rule in the pipeline is called an evaluation gate."),
    ] },
    { t: "Make it a machine", b: [
      T("If testing is a special event, it gets skipped when time is short. So every change goes through the same door, automatically."),
      MAP("ship"),
      Q("11.5", "A test sometimes passes and sometimes fails, with nothing changed. What do you do?", [
        ["Repeat until it passes", "Then you have a machine that turns doubt into green lights."],
        ["Run it several times and compare the share of passes with a limit", "Language models vary. A single green light says little about them, a rate says a lot.", 1],
        ["Delete the test", "The one that annoys you is often the one that knows something."],
      ]),
      W("11.5b", "Write the release rule for Echo in three sentences, so that a machine could check it.", "Which test, which groups, which limit, and what happens if it fails?",
        "A change may be released only if the full golden set of 400 cases was run against the exact version to be released. For each of the five groups, the upper end of the 95% interval must be below its limit, and no group may lose significantly against the live version in a paired comparison (p below 0.01). If one condition fails, the release stops by itself, and only the product owner may override it, in writing, with a reason and an end date.",
        ["Names a concrete test set", "Per group, not on average", "Has numbers", "Says who may break the rule, and how"]),
      R(
        ["NIST AI RMF", "Measure 1 and Manage 1: metrics and go or no-go", "Choose fitting metrics, review them regularly, and use the results to decide whether the system should go ahead at all.", "Five groups, five limits, one automatic stop."],
        ["EU AI Act", "Article 9: risk management as a loop", "For high-risk systems, managing risk is a continuous process with tests against limits that were fixed in advance.", "The limits were set in chapter 2, before anyone had seen a result. That order is the point."],
      ),
    ] },
  ],
};
export default c;
