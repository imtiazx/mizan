import { frac, math, op, sub, t, v } from "../../lib/formula.ts";
import { C, F, L, M, N, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 13, part: "Run", name: "From demo to product", line: "The demo took three weeks. This chapter took six months.",
  pages: [
    { t: "What a demo never shows", b: [
      T("A proof of concept answers one question: **can it work?** Production answers a harder one: **does it still work on Monday at 8, when 340 workshops open, one provider is slow, and somebody uploads a 90 MB photo?**"),
      TB(["", "Proof of concept", "Production"], [
        ["**Users**", "Five friendly colleagues", "2,900 busy people, some of them angry"], ["**Data**", "Clean examples you know", "Whatever arrives, including empty files"], ["**When it fails**", "You laugh and restart", "Fallback, alarm, someone gets a call"], ["**Login and rights**", "A shared password", "Company login, roles, a record of access"], ["**Changes**", "You edit the prompt live", "Tested, numbered, can be undone in 2 minutes"], ["**Cost**", "Nobody looked", "Budget per case, limits, alarm"], ["**Quality**", "“Looks good”", "Measured daily, per group"], ["**Secrets**", "The key is in the code", "In a vault, changed regularly"], ["**Owner**", "You", "A named team with an on-call plan"],
      ], "If you have built proofs of concept until now, this table is the distance."),
      S("13.1", "It is Friday, the pilot starts in two weeks, and there is time for only four things. Which ones can't wait?", ["Before the pilot", "After it"], [
        ["Login with roles", "Before the pilot", "Customer data. No discussion."],
        ["A switch that turns off each part", "Before the pilot", "The most important button in your system. Press it once as a test."],
        ["Traces of each step", "Before the pilot", "Otherwise the pilot teaches you nothing."],
        ["Back to the old version in minutes", "Before the pilot", "You will need it. Probably in week one."],
        ["Automatic scaling for 340 workshops", "After it", "The pilot has twelve."],
        ["A pretty dashboard for management", "After it", "A table by mail will do for now."],
      ]),
    ] },
    { t: "Make it fast enough", b: [
      T("Jonas stands next to a car with dirty hands. After four seconds without a sign he puts the tablet away. The average is not what he feels. He feels the slow ones."),
      L("13.2-speed", "Get the first words on the screen in time", "95 of 100 people see the first words within 3.5 seconds, with every claim checked"),
      M("Percentiles", math(sub(v("p"), v("95")), op("="), t("the time that 95 of 100 requests stay under")),
        "An average hides the tail. Nine answers in 2 seconds and one in 30 make an average of 4.8, and nobody had 4.8.",
        [["p50", "Half are faster, half are slower. The typical case", "Median"], ["p95", "One of twenty is slower. At 20 questions a day, that's each person, every day", "Our goal"], ["p99", "One of a hundred. Here you find timeouts and strange inputs", "For the on-call team"]],
        "1,000 requests sorted by time: p95 is number 950 in the row.",
        "You may not average percentiles across servers or days, and you may not add those of single steps. Always compute them from the raw times."),
      F("tail", "Drag the line and read how many people are served by then. Then let a small part of the requests get stuck, and compare the average with p99."),
      Q("13.2b", "Which trick makes it feel faster without being faster?", [
        ["Showing sentences as soon as they are checked", "The total time is the same. The waiting time isn't. Called streaming.", 1],
        ["A smaller model", "Really faster. And maybe worse, so it must pass the exam again."],
        ["Caching the fixed part of the prompt", "Really faster and cheaper. The provider remembers the beginning if it is always the same."],
      ]),
    ] },
    { t: "What does one solved case cost?", b: [
      M("Cost per solved case", math(frac(t("cost of all runs"), t("cases really solved"))),
        "A cheap system that fails often is expensive. This number notices, the price per call doesn't.",
        [["cost of all runs", "Models, search, checks, retries, and people who review", "$0.19 model cost + $1.10 for people, per case"], ["really solved", "Confirmed by a test, not by a smile", "71% of cases"]],
        "$1.29 / 0.71 = $1.82 per solved case.",
        "Compare it with what a solved case costs today. And look at what is in it: here, people cost six times as much as models. Saving on models would miss the point."),
      N("13.3", "Two versions. A costs $0.20 per case and solves 40%. B costs $0.35 and solves 80%. What does B cost per solved case?", 0.44, 0.01, "dollars", "Divide the cost by the share that is solved.", "0.35 / 0.80 = **$0.44**. A costs $0.50 per solved case, though it looked cheaper. And its unsolved cases go to people, who aren't free."),
      C("13.3b", "The bill doubled in a month. What do you do first?", ["Finds the cause", "Protects quality", "Quick"], [
        ["Switch everything to the smallest model", "Halves the bill today.", [1, 1, 5], "no", "Perhaps you halve the quality too. Without looking, you can't know."],
        ["Break the cost down by part, workshop and day", "The traces have everything.", [5, 5, 4], "pick", "It turned out that one workshop runs a script, and the Mechanic's diary has grown so long that every step rereads 30,000 tokens. Two repairs, no loss."],
        ["Set a hard daily limit", "Echo stops when the money is gone.", [1, 2, 5], "fair", "Good as a safety net. As a first step it means: closed from 3 pm."],
      ], "Usual suspects, in this order: long contexts, loops, retries, one heavy user, and last of all the price of the model."),
    ] },
    { t: "Nine good parts, one bad day", b: [
      T("Echo needs a login service, search, a model provider and the parts system. If one of them is down, Echo is down. Unless you planned for it."),
      M("Availability in a chain", math(t("all up"), op("="), sub(v("a"), v("1")), op("×"), sub(v("a"), v("2")), op("×"), op("…"), op("×"), sub(v("a"), v("n"))),
        "Every service promises 99-point-something. Together they promise less.",
        [["a", "Share of time that one service works", "0.995 each"], ["n", "Services you can't do without", "4"]],
        "0.995⁴ = 0.980. Two percent down, which is 14 hours a month.",
        "Two ways out: need fewer things, or have a second one. Two independent providers with 99.5% each are both down only 0.0025% of the time. In theory. In practice they share a cable somewhere."),
      N("13.4", "Echo needs three services in a row with 99% each. How many hours is it down in a 30-day month (720 hours)?", 21.4, 0.7, "hours", "Multiply the three availabilities. What is missing to 1 is the downtime.", "0.99³ = 0.970. Missing: 0.0297 × 720 = **21 hours**. Nearly three working days."),
      S("13.4b", "Something goes wrong. What should Echo do?", ["Retry after a pause", "Use the substitute", "Stop and call a person"], [
        ["The model provider answers “too many requests”", "Retry after a pause", "Wait a bit longer each time, plus a random bit. Otherwise all 340 workshops come back in the same second."],
        ["The provider has been down for two minutes", "Use the substitute", "The second provider, tested on the golden set. A circuit breaker stops you from knocking on a dead door."],
        ["The claim check doesn't answer", "Stop and call a person", "Never show an unchecked answer because the checker is on a break. For safety, off means closed."],
        ["The rerank service is slow", "Use the substitute", "Take the plain search order. Slightly worse, and say so in the trace."],
      ]),
    ] },
    { t: "Leave a trail", b: [
      T("Remember the freeze frame that was deleted in chapter 1. A **trace** is Echo's freeze frame. It shows every step of one case, with times, versions, costs and results."),
      F("trace", "One real-looking case. Tap a line."),
      T("There is a common language for this, OpenTelemetry. Its rules for generative AI have names for models, tokens and tool calls. In late 2026 they were still marked as under development [otel], so keep your own names in one place where you can change them."),
      Q("13.5", "Traces contain what customers said. What do you do?", [
        ["Store everything forever, it could be useful", "It could also be in the newspaper."],
        ["Remove personal details before storing, restrict access, delete after 90 days, keep numbers longer", "Useful for repairing, and little to steal.", 1],
        ["Store nothing", "Then you are Jonas again."],
      ]),
      Q("13.5b", "Which three version numbers must be in every trace?", [
        ["Browser, tablet, app", "Helpful for the app team."],
        ["Prompt, model, index", "Those are the three things that change the behavior. Without them you can't explain why Tuesday was different from Monday.", 1],
        ["Python, database, server", "Also stored, rarely the reason."],
      ]),
      P("Infrastructure in one paragraph", "Echo's own code runs in containers, at least two copies in different data centers. New copies start when the queue grows. Long jobs such as the Investigators go through a queue, so they never slow down a waiting technician. Everything is described in files and can be rebuilt from scratch in an hour. Somebody has tried it."),
      R(
        ["EU AI Act", "Articles 12 and 19: logs", "High-risk systems must log events automatically, and the logs must be kept for a fitting time.", "Traces for 90 days without names. Approvals for high-voltage work for ten years, because that is a safety record."],
        ["ISO/IEC 42001", "Annex A: operation and monitoring", "Define how the system runs, who watches it, what gets logged, and who repairs it.", "One page on the wall of the on-call room: who, how, which switch."],
      ),
    ] },
  ],
};
export default c;
