import { C, H, K, L, MAP, N, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 16, part: "Run", name: "One year later", line: "Minus 6 degrees. Cobblestones. The screens stay on.",
  pages: [
    { t: "The same call, again", b: [
      T("A year has passed. A man in Trondheim calls his workshop. His V4 went dark this morning, on the bridge, for a moment. The advisor's screen asks three questions: How cold was it? What kind of road? How fast? He is surprised that anyone wants to know."),
      MAP("tobe", "The new path of the same complaint. Compare it with the map in chapter 1."),
      T("Look at who does the work: Jonas's hands, Jonas's decision. **Echo didn't replace anyone. It carried information from one desk to the next without losing it.** That was the problem from the beginning."),
      T("And Ines? She got a letter in March. Weeks 12 to 15, please come by, it takes 25 minutes. She doesn't know that a team of agents found her car. She only knows that for once somebody called her first."),
    ] },
    { t: "Before and after", b: [
      T("This comparison uses **your** Echo, with your controls. Move the slider and see how much depends on people really using it. The model behind it is simple and mine, so take the direction seriously and not the decimals."),
      L("16.2-compare", "Compare today with your Echo", "Find out how much use it needs to pay for itself"),
      TB(["What changed", "Before", "After"], [
        ["Conditions of the fault", "Lost at the front desk", "Asked for and stored"], ["Outdated bulletins", "Found first", "Hidden"], ["Suspicious parts", "Replaced", "Tested first"], ["Supplier's result", "In a PDF, in another department", "Next to the case, warns the next technician"], ["Sixty cars, one cause", "Nobody knows", "Found within weeks"], ["Three questions in the form", "Didn't exist", "The cheapest improvement of all, without AI"],
      ]),
      Q("16.2b", "Healthy parts fell from 46% to 36% in the pilot. Did Echo do it?", [
        ["Yes, that's what we built it for", "Perhaps. The winter was also mild, and the pilot workshops were volunteers."],
        ["Compare with similar workshops that didn't have Echo, over the same months", "If they went from 46% to 43%, then 3 points were the weather and about 7 were Echo. The method is called difference in differences.", 1],
        ["Nobody can know", "You can, if you keep a comparison group. That has to be planned before launch."],
      ]),
      N("16.2c", "Pilot workshops: from 46% to 36%. Workshops without Echo: from 46% to 43%. How many points did Echo contribute?", 7, 0.1, "points", "Subtract what would have happened anyway.", "10 minus 3 is **7 points**. Less impressive on a slide. Much more impressive to someone who knows the trade."),
    ] },
    { t: "Go bigger, carefully", b: [
      T("It works, and now everyone wants it: other countries, other car lines, trucks. Growing is a new project, not a copy."),
      S("16.3", "What must be done again?", ["Again, fully", "A short check", "Can stay"], [
        ["Launch in Spain: the golden set", "Again, fully", "Other language, other heat, other faults. Heat breaks different things than cold."],
        ["Launch in Spain: the high-voltage lock", "A short check", "The lock stays. Check whether the training certificates have other names there."],
        ["Trucks: the problem analysis from chapter 1", "Again, fully", "A truck that stands still costs its owner thousands a day. The people, the money and the faults are different."],
        ["The harness for the agent", "Can stay", "It doesn't know anything about cars. That was good design."],
        ["The list of attacks", "A short check", "New ways in? New suppliers? Then add, don't restart."],
      ]),
      C("16.3b", "Which of the three requests comes first?", ["Value", "Little new risk", "Little work"], [
        ["Same cars, new country", "Finland: cold, similar fleet.", [4, 5, 4], "pick", "One new language, everything else is known. You learn how to grow while only one thing changes."],
        ["New car line", "The V8 with a new high-voltage system.", [4, 2, 2], "fair", "Valuable, with new dangers. Second."],
        ["Sell it to another carmaker", "Money at once.", [3, 1, 1], "no", "Other data, other contracts, other liability. And your team would leave Echo alone in its first year."],
      ], "Change one thing at a time. That goes for prompts and for continents."),
      P("What scales and what doesn't", "The platform scales: login, traces, gates, harness. Knowledge doesn't: each new area needs its own problem statement, its own golden set and its own experts. Plan the money along this line."),
    ] },
    { t: "What this book hid from you", b: [
      T("A good evaluation names its own weak spots. So here are the ones of this book."),
      K(
        { t: "Echo isn't a real model", tag: "Simulated", body: "Its mistakes come from tables and dice, always the same dice. Real models fail in ways that nobody put into a table." },
        { t: "The effects are cleaner than in life", tag: "Simplified", body: "One control stops 90% of a kind of mistake? You will be happy with 40%. And controls get into each other's way." },
        { t: "Scores and prices are mine", tag: "Judgment", body: "The dots in the decision tables are opinions with reasons. In your company they may look different. Argue with them." },
        { t: "The law is shortened", tag: "Not advice", body: "One or two sentences per article can only show the idea. Before you rely on it, read the text and talk to someone who does this for a living." },
        { t: "Months became minutes", tag: "Time", body: "You decided in seconds what takes teams weeks of meetings. The hard part of this job is often to stay kind and stubborn in week seven." },
      ),
      T("The figures with a source link are real. The car connector physics is real in its direction and simplified in its numbers."),
    ] },
    { t: "What you take with you", b: [
      T("If you forget everything else, keep these eight sentences."),
      TB(["When", "Ask"], [
        ["Someone has an idea", "**What happens today, and who suffers from it?**"], ["Someone wants to use AI", "**Would a rule or a better form do?**"], ["Someone shows a score", "**On what, for whom, compared to what?**"], ["Someone shows an average", "**Which group is hidden in it?**"], ["All tests passed", "**How many were there, and what could still hide?**"], ["Something is broken", "**Where along the chain does right turn into wrong?**"], ["Someone says it is safe", "**What happens when it fails anyway?**"], ["It has been running quietly for months", "**Would we notice?**"],
      ]),
      H("Your last task"),
      W("16.5", "Think of a real process you know. Describe its problem in five sentences, without mentioning AI.", "At work, at the doctor's, at the town hall. What happens, to whom, how often, what does it cost, and why has nobody fixed it?",
        "There is no model answer here, because it is your problem now. If the word AI doesn't appear and you still want to solve it, you have found a good one.",
        ["What happens, seen by the person affected", "A number, or how you would get one", "Why it lasts", "No solution hidden in it"]),
      Q("16.5b", "Which chapter would you start with if you had to deliver an AI project next week?", [
        ["Chapter 5, building is the fun part", "It is. And in week nine you would come back to page one."],
        ["Chapter 13, production is what I didn't know", "You will need it. The order still matters."],
        ["Chapter 1", "An evening in the workshop, standing next to someone who does the work. It costs nothing, and no model can do it for you.", 1],
      ]),
      R(
        ["All of them", "What the rulebooks have in common", "NIST, ISO and the EU AI Act use different words for the same five habits: know the context, name an owner, test honestly, be open about limits, keep watching.", "You practiced all five. If an auditor asks you tomorrow, you don't have to have read everything. You have to be able to show what you did."],
      ),
      T("Mizan means balance. On one side lies what a system promises. On the other side, what somebody took the trouble to find out. **From now on, that somebody can be you.**"),
    ] },
  ],
};
export default c;
