import { frac, math, op, row, sqrt, sub, t, v } from "../../lib/formula.ts";
import { C, L, M, MAP, N, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 15, part: "Run", name: "The first ninety days", line: "Software breaks when you change it. AI also breaks when the world changes.",
  pages: [
    { t: "Where to draw the alarm line", b: [
      T("Nobody touched Echo for a month. The model is the same, the prompt is the same. Can it still get worse? Yes. New cars, new words, new documents, winter. This is called **drift**: the world moves away from what you tested."),
      T("So you check a sample each day. Some days are worse by chance. When is it more than chance?"),
      M("The alarm line", math(t("line"), op("="), sub(v("p"), v("0")), op("+"), v("3"), op("×"), sqrt(frac(row(sub(v("p"), v("0")), op("("), v("1"), op("−"), sub(v("p"), v("0")), op(")")), v("n")))),
        "Without a line, somebody panics each Monday. With the line too high, nobody ever does.",
        [["p₀", "Your normal failure rate, from the exam", "0.02"], ["n", "Answers checked per day", "100"], ["3", "Three times the usual wobble. Chance alone gets there roughly once in some hundred days", "Used in factories for about a hundred years"]],
        "0.02 + 3 × √(0.02 × 0.98 / 100) = 0.02 + 0.042 = 6.2%.",
        "Seven failures in 100 ring the bell. If you also ask for two days in a row, false alarms nearly vanish, and you lose a day."),
      N("15.1", "You check 400 answers a day instead of 100. The normal rate is still 2%. Where is the line now?", 4.1, 0.2, "%", "Only n changes. The root of (0.0196 / 400).", "0.02 + 3 × 0.007 = **4.1%**. More checks, finer hearing. Four times the reading for a line that is half as far away."),
    ] },
    { t: "One monitor, ninety days", b: [
      T("You have money to let people check 100 answers a day. Where should they look? Choose one, watch 90 days pass, then compare it with another."),
      L("15.2-watch", "Find the monitor that would have saved you", "Try at least two of them"),
      TB(["Watch this", "Because", "Clock"], [
        ["Speed, errors, cost", "Is it running at all?", "Seconds"], ["What comes in: topics, languages, length", "Notices that the world changes, before results get worse", "Hours"], ["Quality per group, by judge and by people", "The heart of it", "Days"], ["Corrections and complaints", "Cheap, honest, incomplete", "Days"], ["Healthy parts, repeat visits", "What it was all for", "Two months"],
      ], "Five layers. If only the first exists, Echo can talk nonsense for weeks with a perfect green dashboard."),
      Q("15.2b", "The monitor for all answers never rang. Was it badly built?", [
        ["Yes, the line was too high", "Lower it, and it rings every week for nothing."],
        ["No. A small group drowned in a large average", "5% of cases, going from 2% to 90% wrong, and the total moves by a few points. Always give risky groups their own monitor.", 1],
      ]),
    ] },
    { t: "Day 38, 10:04", b: [
      T("The coffee is still hot. Then the alarm. You are on call. Every choice costs minutes, and while you think, Echo keeps answering."),
      L("15.3-incident", "Get Echo through a bad day", "Few minutes, few wrong repairs"),
      T("Do you remember the question from chapter 3, about the empty “replaced by” field? This was it. A decision in month two became an alarm in month ten."),
      P("Blameless reviews", "After each incident, write one page: what happened, when we noticed, why not earlier, what we change. No names. If people are punished, the next incident will be reported later. The most important number is the time between **start** and **notice**."),
      R(
        ["EU AI Act", "Articles 72 and 73: watch after launch, report serious incidents", "Providers of high-risk systems must collect experience from real use, and report serious incidents to the authorities within short time limits.", "Echo probably isn't covered. The phone number of the responsible lawyer is still in the emergency plan. It isn't the morning to look for it."],
        ["NIST AI RMF", "Manage 4: response and recovery", "Have a plan for incidents, practice it, tell those affected, and learn from it.", "Every quarter we switch off a part on purpose and take the time. The first try took 47 minutes. Now it is four."],
      ),
    ] },
    { t: "When people stop checking", b: [
      T("Month four. Everything is green. Jonas follows Echo's advice in 97% of cases. In month one it was 71%. Is that trust, or something else?"),
      T("It is called **automation bias**: a tool that is usually right makes people stop looking. The better Echo gets, the more dangerous its rare mistakes become."),
      C("15.4", "What do you do against it?", ["Works", "Doesn't annoy", "Measurable"], [
        ["Add a warning: “AI can make mistakes”", "On every screen.", [1, 3, 1], "no", "After two days nobody sees it. It protects the lawyer, not Ines."],
        ["Ask for the technician's own guess first, for one in ten cases", "Then show Echo's.", [4, 4, 5], "pick", "Keeps the skill alive, and shows you where people and Echo disagree. Honest disagreement is worth more than silent consent."],
        ["Hide the confidence number", "So people think for themselves.", [2, 4, 2], "no", "You take away the one hint that would tell them when to doubt."],
        ["Let every answer be confirmed twice", "Safe is safe.", [2, 1, 3], "no", "Two reflexes instead of one."],
      ], "Watch the other direction too. If the share falls to 40%, people have lost trust, maybe for good reasons."),
      Q("15.4b", "Echo is so good that new technicians never learn to find a fault on their own. Whose problem is that?", [
        ["The training department's", "Partly. They need to know about it."],
        ["Ours too. A system changes the people who use it, and in five years someone must still recognize when it is wrong", "Impact isn't only what happens on day one. That is why the impact assessment gets repeated each year.", 1],
        ["Nobody's, that is progress", "Until the day when the network is down."],
      ]),
    ] },
    { t: "Get better every week", b: [
      T("A product isn't finished at launch. This loop is what makes the difference after a year, and it costs a few hours a week."),
      MAP("loop"),
      S("15.5", "The provider announces: “The new model version is better in every way. Switch by 1 March.” What do you do, and in which order of importance?", ["Must do", "Nice to have", "Don't"], [
        ["Run the golden set and the attack set with the new version", "Must do", "Better on average for the world says nothing about your cold cases."],
        ["Switch on the last day, so there is more time", "Don't", "Then you have no way back. Switch early while the old version still runs."],
        ["Check the kappa of the judge again", "Must do", "If the judge runs on the new model as well, your ruler has changed too."],
        ["Shorten prompts that worked around old weaknesses", "Nice to have", "Often possible. As a separate change with its own test."],
        ["Trust the provider's comparison table", "Don't", "They tested their questions."],
      ]),
      T("And sometimes the right step is to **switch it off**. If the pin problem is solved in the factory, if a rule does the job, or if nobody answers for it any more: archive the data, tell the users, close it properly. A forgotten AI system is a danger with a server bill."),
      R(
        ["ISO/IEC 42001", "Continual improvement", "Look regularly at what works and what doesn't, and improve on purpose and not by accident.", "One hour each Friday, twenty traces, one fix."],
        ["NIST AI RMF", "Govern 1.7 and Manage 2.4: switching off", "Plan how a system is taken out of service safely, and who may stop it at any time.", "The switch from chapter 13, and a last page in the folder: how to say goodbye to Echo."],
      ),
    ] },
  ],
};
export default c;
