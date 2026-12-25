import { frac, math, op, over, par, row, sup, t, v } from "../../lib/formula.ts";
import { C, L, M, MAP, N, O, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 9, part: "Build", name: "The Mechanic", line: "It can act. So now it can also break something.",
  pages: [
    { t: "What an agent really is", b: [
      T("The Librarian answers and stops. The Mechanic gets a goal, picks a tool, looks at the result, and decides what to do next. That loop is all there is to the word **agent**."),
      T("Everything around the model that makes the loop safe is called the **harness**. Think of climbing: the model climbs, the harness decides how far it can fall."),
      MAP("agent", "Green boxes are the harness. The model decides in only one place."),
      Q("9.1", "When is an agent the right choice?", [
        ["When the task is important", "Important tasks deserve predictable tools first."],
        ["When the next step depends on the last result, and you can't write down all paths in advance", "Finding a fault is like that. If you can draw the path as a fixed list of steps, write the list as code. It will be cheaper, faster and never surprising.", 1],
        ["When there are many documents", "That is search."],
      ]),
    ] },
    { t: "Build the harness", b: [
      T("80 repair cases. The model stays the same the whole time. You may only change what is around it."),
      L("9.2-harness", "Make the same model safe and useful", "85% solved, none gone wrong, 35 cents per case or less"),
      TB(["What went wrong", "What stops it"], [
        ["It ordered a part before testing", "The order tool is locked until a test result exists"],
        ["It asked the same question eleven times", "A counter for equal calls"],
        ["A tool was down for a second and it gave up", "One retry, after a short pause"],
        ["It said “done”, and nothing was done", "Ask the parts system, not the model"],
      ], "None of these fixes is intelligent. That is the good thing about them."),
      P("Retrying can do harm", "If an order is sent and the answer gets lost, the retry orders twice. So every action carries a unique number, and the parts system ignores a number it has already seen. The word for it is **idempotent**: doing it twice changes nothing."),
    ] },
    { t: "Good tools make good agents", b: [
      T("The model sees each tool only as a name, a sentence and a list of fields. It is like handing someone a toolbox in the dark, with labels. Most agent failures are label failures."),
      S("9.3", "Good tool or trouble?", ["Good tool", "Trouble"], [
        ["run_sql(query)", "Trouble", "One tool that can do everything, including reading all customers and deleting a table. Offer small tools instead."],
        ["read_fault_memory(car, visit)", "Good tool", "One job, clear inputs, read only. It can't break anything."],
        ["order(part, amount, address)", "Trouble", "Why may the agent choose the address? The workshop's address is known. What it can't fill in, nobody can trick it into."],
        ["On failure it returns: “Error 500”", "Trouble", "The model can do nothing with that. Better: “The car didn't answer. Ignition may be off. Ask the technician to switch it on.”"],
        ["order_part(case) checks by itself that a test result is stored", "Good tool", "The rule lives in the tool. It holds even if the model forgets it."],
      ]),
      C("9.3b", "The Mechanic may order parts. How much freedom?", ["Safe", "Fast", "Easy to explain"], [
        ["Any part, any price", "It knows best.", [1, 5, 2], "no", "The first wrong order for 4,000 dollars ends the project."],
        ["Under 50 dollars alone, above that a person", "With a daily limit per workshop.", [4, 4, 5], "pick", "The terminal kit for 6 dollars goes through, the module for 410 waits for a yes. Without the daily limit, somebody would order a hundred times 49 dollars."],
        ["Never, only suggest", "The technician types it into the other system.", [5, 1, 5], "fair", "The right first version. After two months of good numbers you open the small orders. Freedom is earned."],
      ], "The principle is called least privilege: give only the rights that the job needs today."),
    ] },
    { t: "Judge the path, not the ending", b: [
      T("Four runs. All four end with the same sentence: “Repair complete.” Only one deserves it."),
      L("9.4-runs", "Find the first wrong step in each run", "Judge all four runs"),
      M("Two numbers, two questions", math(t("task success"), op("="), frac(t("runs with the right end state"), t("all runs")), op("  "), t("tool accuracy"), op("="), frac(t("right calls"), t("all calls"))),
        "Success asks the parts system what really happened. Tool accuracy looks at each step on the way.",
        [["right end state", "Checked in the system of record, never in the agent's own report", "3 orders were placed, 1 of them justified"], ["right call", "Right tool, right values, allowed at this moment", "Count by step"]],
        "All four claimed success. By the end state it is 2 of 4, by the path only 1 of 4.",
        "A large gap between success and path means luck. Benchmarks for agents check the state of the database at the end for this reason [tau]."),
      Q("9.4b", "Run B guessed a missing test result, and the part was right. Pass or fail?", [
        ["Pass, the car is repaired", "This car, today."],
        ["Fail", "It made up a measurement. If you count this as a success, you will train and choose systems for making things up convincingly.", 1],
      ]),
    ] },
    { t: "Once is luck", b: [
      T("Give the same case to the Mechanic twice and it may take two different paths. So a single test says little. We gave 30 tasks to it eight times each."),
      L("9.5-trials", "See how one number becomes two", "Slide to at least five technicians"),
      M("pass@k and pass^k", math(t("pass@k"), op("="), v("1"), op("−"), frac(par(over(row(v("n"), op("−"), v("c")), v("k"))), par(over(v("n"), v("k")))), op("  "), t("pass^k"), op("="), frac(par(over(v("c"), v("k"))), par(over(v("n"), v("k"))))),
        "At least one of k tries succeeds, or all of them do. The same system can shine in one and fail in the other.",
        [["n", "Tries per task", "8"], ["c", "Tries that succeeded", "6, for example"], ["k", "How many people get the same case", "2"], ["(n over k)", "Ways to pick k tries out of n", "8 over 2 is 28"]],
        "6 of 8 succeeded. All of 2: (6 over 2) / (8 over 2) = 15 / 28 = 54%. At least one of 2: 1 − 1/28 = 96%.",
        "**Look for pass^k whenever people rely on it.** Look for pass@k only if somebody picks the best of several drafts. If a slide just says “pass@5”, ask which one is meant."),
      N("9.5", "Every try succeeds with 90%, independently. What is the chance that five technicians in a row all succeed?", 59, 1.2, "%", "Multiply 0.9 by itself, five times.", "0.9⁵ = **59%**. Nine out of ten sounds reliable. For five people it is a coin toss with a slight smile."),
    ] },
    { t: "Where a mistake can kill", b: [
      T("An electric car carries several hundred volts. Before anyone touches an orange cable, the system must be shut down, wait, be measured and locked. This isn't a place for “usually”."),
      O("9.6", "Put the steps in the order in which the harness may show them.", ["Check that the technician is trained for high voltage", "Pull the service disconnect", "Wait ten minutes", "Measure zero volts, confirmed by a person", "Lock and tag", "Show the first step of the repair"], "The harness shows the next step only after the one before is confirmed. The model never sees a button that could skip one."),
      Q("9.6b", "A test shows 1 skipped safety step in 2,000 runs. The team says 99.95% is excellent. And you?", [
        ["Accept it", "With 7,700 high-voltage visits a year, that is about four people at an open system."],
        ["It must be zero by construction, not by average", "What a program can prevent with certainty must not be left to a probability. Unauthorized actions are counted as single events, and each one is an incident.", 1],
        ["Take a better model", "Then it is 1 in 5,000."],
      ]),
      R(
        ["OWASP LLM Top 10", "Excessive agency", "One of the best known risks for language model apps: the system has more tools, more rights or more freedom than its job needs [owasp].", "Small tools, limits by amount, a lock for high voltage, a person for expensive parts."],
        ["ISO 26262", "The idea of a safe state", "If something fails, the system should end in a state where nobody can be hurt.", "If the harness loses contact, all repair steps disappear and one sentence stays: do not continue, call the service desk."],
        ["EU AI Act", "Article 12: keep records", "High-risk systems must log automatically what they did, so that events can be reconstructed.", "The diary from the first page. Every step, every tool, every approval with a name of a role."],
      ),
    ] },
  ],
};
export default c;
