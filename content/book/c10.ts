import { frac, math, op, sub, sup, t, v } from "../../lib/formula.ts";
import { C, F, K, L, M, MAP, N, P, Q, R, S, T, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 10, part: "Build", name: "The Investigators", line: "Sixty bad days in sixty workshops, or one bad week in one factory?",
  pages: [
    { t: "One agent or a team?", b: [
      T("Everything so far helps with **one** car. Remember the fourth wall: each workshop sees one car. Somebody has to read all 1,900 stories and ask what they have in common."),
      C("10.1", "Who should do this investigation?", ["Quality", "Cheap", "Easy to debug"], [
        ["One agent with all tools", "Reads, counts and concludes alone.", [2, 4, 4], "fair", "Always try this first. Here it fails for a simple reason: 1,900 stories don't fit on its desk, and after 200 it has forgotten the first."],
        ["A fixed pipeline of code and single model calls", "Extract, group, summarize.", [3, 5, 5], "fair", "Strong, cheap, boring. It finds what you told it to look for. Keep it as the baseline."],
        ["A lead with specialists and a skeptic", "Work in parallel, one of them only disagrees.", [4, 2, 2], "pick", "Reading can be done in parallel, the skills differ, and the open question has no fixed path. You pay with many more tokens, and with new ways to fail."],
        ["Ten equal agents in a discussion", "They will find a consensus.", [2, 1, 1], "no", "They do. Quickly, politely, and often around the first idea."],
      ], "A team is worth it if the work splits into parts, the parts need different skills, and the result is worth the price."),
      MAP("team"),
    ] },
    { t: "How teams fail", b: [
      T("Researchers read more than 1,600 recordings of agent teams at work and found 14 ways to fail, in three groups [mast]. Few of them had to do with a weak model. Most would sound familiar in any office."),
      K(
        { t: "Badly set up", tag: "Design of the system", body: "Nobody was told clearly what to deliver, when to stop, or who decides. Agents repeat work or never finish.", more: [["In our team", "The Reader hands over a table with fixed columns, not a text"], ["Test", "Does each role still know its task after 30 steps?"]] },
        { t: "Talking past each other", tag: "Alignment between agents", body: "One agent noticed something important and didn't mention it. Another one didn't ask. The result looks complete.", more: [["In our team", "Each handover has a line: what I don't know"], ["Test", "Hide a contradiction in the data. Does it reach the final page?"]] },
        { t: "Nobody checks", tag: "Verification", body: "The work was accepted because it was there. Or the check was done by the same model with the same blind spot.", more: [["In our team", "The Skeptic, with other instructions and best another model"], ["Test", "Give it a wrong conclusion. Does it object?"]] },
      ),
      S("10.2", "Which group does it belong to?", ["Badly set up", "Talking past each other", "Nobody checks"], [
        ["The Counter found only 9 cars in a group. The final page says “a clear trend”", "Nobody checks", "Nobody asked for the group size."],
        ["The Historian saw that the plant changed a machine, and wrote it in a footnote nobody read", "Talking past each other", "The decisive fact was in the room."],
        ["Two agents read the same 600 stories", "Badly set up", "The lead didn't divide the work clearly. Costs double, finds nothing new."],
        ["The team is still discussing after 90 minutes and $40", "Badly set up", "No stop rule and no budget."],
      ]),
      Q("10.2b", "A chain of five agents. Each one gets it right 95% of the time. How often is the whole chain right, if mistakes are independent?", [
        ["95%", "Only if there were one of them."],
        ["77%", "0.95⁵ = 0.77. Each handover costs. That is why the first question is always: could it be fewer?", 1],
        ["99.9%, since five see more than one", "True if they check each other. False if they pass work along."],
      ]),
    ] },
    { t: "Find the week", b: [
      T("Your turn. 240 cars with electrical complaints, 60 of them keep coming back. Group them by anything you like, and look for a group that comes back far more often than the average."),
      L("10.3-fleet", "Find what the sixty cars share", "A group that comes back at least three times as often as average"),
      M("Lift", math(t("lift"), op("="), frac(t("share coming back in this group"), t("share coming back in all cars"))),
        "To see whether a group is special or simply large.",
        [["in this group", "Cars that came back, divided by cars in the group", "48 of 61 = 79%"], ["in all cars", "The same for everybody", "60 of 240 = 25%"]],
        "0.79 / 0.25 = 3.1. These cars come back three times as often as average.",
        "1 is ordinary. High lift in a tiny group is probably luck, so always show the size next to it."),
      N("10.3", "Of 103 cars whose fault appeared below 5 degrees, 50 came back. In all cars it is 60 of 240. What is the lift?", 1.94, 0.04, "", "First the share in the group. Then divide it by 25%.", "50 / 103 = 48.5%. Divided by 25% is **1.94**. Interesting, and a trap: cold makes the fault visible. It didn't cause it."),
    ] },
    { t: "It looks like the cause", b: [
      T("The Investigators' first draft said: “The cause is cold weather. Recommendation: warmer parking.” The Skeptic sent it back. This is the most common mistake of clever systems and of clever people."),
      S("10.4", "Cause, or only a companion?", ["Cause", "Makes it visible", "Coincidence"], [
        ["A worn crimp tool in weeks 12 to 15", "Cause", "It comes first, explains the pin, and holds in every country and every weather."],
        ["Temperature below 5 degrees", "Makes it visible", "Cars from week 30 drive in the same cold and are fine."],
        ["Cars in Norway", "Makes it visible", "More cold, more rough roads. Compare cars from the same weeks and the difference between countries nearly disappears."],
        ["The control module was replaced", "Coincidence", "It was replaced because of the fault, not the other way round."],
      ]),
      Q("10.4b", "What is the strongest next proof before Veldt writes to 9,000 owners?", [
        ["Let the agents run again", "The same question to the same witness."],
        ["Open the connector on 20 cars from weeks 12 to 15 and on 20 from other weeks, without telling the inspector which is which", "A small, blind, physical test. An agent proposes, reality decides.", 1],
        ["Ask a larger model", "It would write a more convincing letter."],
      ]),
      P("Recalls are decided by people", "The Investigators deliver one page with evidence, group size, open doubts and other explanations. Engineers and lawyers decide. Nobody at Veldt wants to explain to an authority that an agent sent the letter."),
    ] },
    { t: "Is the team worth its price?", b: [
      M("Chance that a chain holds", math(sub(v("p"), t("chain")), op("="), sup(v("p"), v("n"))),
        "Every extra agent and every extra step can go wrong. This shows how fast that adds up.",
        [["p", "Chance that one step is right", "0.98"], ["n", "Number of steps in a row", "20"]],
        "0.98²⁰ = 67%. Steps that are 98% reliable give a chain that fails every third time.",
        "Three ways out: fewer steps, better steps, or checks in between that catch mistakes before they travel."),
      F("chain", "Send one case down the chain, then a thousand. The bars show at which step they broke."),
      T("We compared three versions on 24 old investigations with a known result."),
      C("10.5", "Team, single agent or pipeline? Here are the results. Decide.", ["Right cause found", "Cost per run", "Few false alarms"], [
        ["Pipeline", "11 of 24 found. $0.90 per run. 2 false alarms.", [2, 5, 4], "fair", "Misses more than half. As a daily, cheap first filter it is excellent."],
        ["Single agent", "13 of 24. $4 per run. 6 false alarms.", [3, 4, 2], "no", "Slightly more found, three times the false alarms. Every false alarm costs engineers a week."],
        ["Team with a skeptic", "19 of 24. $12 per run. 3 false alarms.", [4, 2, 4], "pick", "Once a week, $12. A single real find saves more than the project costs. For a daily job the answer would be different."],
      ], "24 investigations are few. The difference between 19 and 13 may be partly luck, so keep the pipeline running next to it as a control."),
      R(
        ["NIST AI RMF", "Govern 6 and Map 4: parts from others", "Know which parts of your system come from someone else, and what happens if they change or disappear.", "Two model providers, one agent framework, all versions fixed. If the framework disappears, the lead is 200 lines of our own code."],
        ["IATF 16949", "Warranty management in the car industry", "The industry's quality standard expects a process for analyzing returned parts, and it explicitly includes parts where no trouble was found.", "The weekly page of the Investigators becomes part of this existing process. New tool, old and proven meeting."],
      ),
    ] },
  ],
};
export default c;
