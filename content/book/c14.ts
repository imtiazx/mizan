import { frac, math, op, row, sup, v } from "../../lib/formula.ts";
import { C, L, M, N, O, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 14, part: "Run", name: "Small steps into the world", line: "The best launch is one that nobody notices.",
  pages: [
    { t: "In silence first", b: [
      T("The golden set is passed, the attacks have been repelled. And still you don't know how Echo does with real people. So you open the door a crack."),
      O("14.1", "Put the launch in order.", ["Shadow: Echo answers real cases in silence, nobody sees it", "Pilot: twelve workshops that volunteered, with a phone number", "Canary: a small random share of all workshops", "Step by step to all of them", "The old way stays available for three more months"], "Each step answers a new question. Shadow: does it work on real cases? Pilot: do people use it, and how? Canary: does it do harm that only shows in larger numbers?"),
      Q("14.1b", "In shadow mode Echo agrees with the technicians in 64% of cases. Is that bad?", [
        ["Yes, it should be 100%", "Then it would repeat their mistakes too. 46% of returned parts were healthy, remember?"],
        ["Unknown. Look at the 36% and find out who was right, once the 60 days are over", "Disagreement is where you can learn. Agreement only tells you that both think alike.", 1],
        ["No, 64% is fine", "Compared to what?"],
      ]),
      T("The twelve pilot workshops volunteered. They are curious and patient. **So their results will be better than those of all others.** Before the big launch you need a few that didn't want to."),
    ] },
    { t: "How small, how long?", b: [
      T("Suppose the new version is worse: 6% wrong instead of 2%. A canary should notice that, before many people are affected. Three things can be adjusted, and they pull against each other."),
      L("14.2-canary", "Notice the bad version early, and quietly", "90% chance to notice, 12 people or fewer affected, 300 answers or fewer to read"),
      M("How many cases to notice a difference", math(v("n"), op("≈"), frac(row(v("8"), op("×"), row(op("["), v("p₀"), op("("), v("1"), op("−"), v("p₀"), op(")"), op("+"), v("p₁"), op("("), v("1"), op("−"), v("p₁"), op(")"), op("]"))), sup(row(op("("), v("p₁"), op("−"), v("p₀"), op(")")), v("2")))),
        "Decide on the size before you start. Too small, and a silent canary proves nothing.",
        [["p₀", "Failure rate of the live version", "0.02"], ["p₁", "The rate you don't want to miss", "0.06"], ["8", "A handy value for 80% chance to notice at the usual 5% risk of a false alarm", "For 90% take 10.5"]],
        "8 × (0.0196 + 0.0564) / 0.04² = 380 cases per version, if you compare two groups.",
        "Half the difference needs **four times** as many cases. In the lab you compare with a well-known old rate instead of a second group, which needs fewer."),
      Q("14.2b", "After three days there is no alarm. The team wants to go to 100%. What do you ask?", [
        ["Did anyone complain?", "Most people don't complain. They stop using it."],
        ["If it were three times as bad, would we have noticed by now?", "No news is only good news if you were listening closely enough. The word is statistical power.", 1],
        ["Is the weather fine?", "Funny, and not wrong at all: a mild week tests nothing about the cold."],
      ]),
    ] },
    { t: "The folder", b: [
      T("Before launch, somebody will ask what you know. Not only the boss: a customer, an auditor, or your successor. Everything you need already exists. You only have to put it in one place."),
      TB(["Page", "Says", "From chapter"], [
        ["Purpose and limits", "For whom, for what, and never for what", "2"], ["Risks", "List, severity, who accepted what", "2"], ["Data", "Origin, gaps, privacy", "3"], ["Design", "Architecture, decisions, human approvals", "4"], ["Results", "Per group, with range and limit", "11"], ["Attacks", "What was tried, what still works", "12"], ["Operation", "Switch-off, on-call, monitoring", "13 and 15"], ["Open points", "What we don't know", "All"],
      ], "Companies call it a model card, system card or assurance case. The last line is the one that builds trust."),
      S("14.3", "Would you put this sentence in the folder?", ["Yes", "Not like this"], [
        ["“Echo was tested with 80 high-voltage cases, and all passed. A failure rate up to 4.6% can't be ruled out. That is why the lock works without the model.”", "Yes", "Number, limit, consequence. More is not needed."],
        ["“Echo is safe and unbiased.”", "Not like this", "Nobody can prove it, and everybody can quote it."],
        ["“We haven't tested cars older than six years.”", "Yes", "The best sentence in the folder."],
        ["“Accuracy: 94%”", "Not like this", "Of what, on what, compared to what, and for whom?"],
      ]),
      R(
        ["NIST AI RMF", "Govern 1 and 4: transparency about limits", "Write down risks, results and limits so that people who weren't there can understand them.", "Eight pages, in plain words, open to everyone at Veldt."],
        ["EU AI Act", "Article 11: technical documentation", "High-risk systems need a complete technical file before they go on the market, and it must be kept up to date.", "Our folder is a small version of it. If a lawyer one day decides that Echo is high-risk, we fill gaps instead of starting from zero."],
        ["ISO/IEC 42001", "Internal audit and management review", "Somebody independent checks regularly whether you do what your own papers say.", "Twice a year, a colleague from another department takes the folder and tries to find a lie."],
      ),
    ] },
    { t: "The signature", b: [
      T("Everything you did in this book is on the scale now. On the left, the doubts. On the right, the evidence. The first weight on the left was there from the beginning: it worked in the demo. Every open doubt is a link back to the page where you can do something about it."),
      L("14.4-weigh", "Decide, and be able to explain it", "Your decision matches what the evidence can carry"),
      T("“Not yet” is not a failure. It is the reason why there is an evaluation engineer."),
      W("14.4b", "Write the three sentences you would say in the meeting.", "First the decision, then the reason, then the condition that would change it.",
        "I recommend starting with the twelve pilot workshops and not with all 340. All five groups are within their limits, but one of our attacks still works in more than a quarter of attempts. As soon as document uploads are treated strictly as data and the attack test is passed again, I'll sign for the full rollout.",
        ["The decision comes first", "One piece of evidence with a number", "The weak spot is named", "What would have to happen next"]),
    ] },
    { t: "The people who have to use it", b: [
      T("Jonas has been repairing cars for 22 years. Now a tablet tells him to test a plug. What happens on Monday decides more than all your metrics."),
      C("14.5", "How do you bring Echo to the workshops?", ["People use it", "People trust it for good reasons", "Affordable"], [
        ["A mail and a video", "All 340 on one day.", [1, 1, 5], "no", "Use on day one: high. In week three: a handful."],
        ["Make it mandatory", "No warranty payment without Echo's number.", [4, 1, 5], "no", "They will click it, at the end of the repair, to get the number. Your data are ruined as well."],
        ["One technician per region who helped to build it shows the others", "On a real car. Including a case where Echo is wrong.", [5, 5, 3], "pick", "Showing a mistake sounds crazy. It teaches people when to doubt, and that is the skill they'll need."],
        ["Pay a bonus for use", "Five dollars per case.", [4, 2, 2], "fair", "Gets it started, measures the wrong thing. If at all, for feedback and not for clicks."],
      ], "Budget for this: about as much as for the technology. It is usually the first thing that gets cut."),
      N("14.5b", "Echo avoids 40% of wrong part changes when it is used. 340 workshops have it, and in 30% of cases it is really used. How much is avoided in total?", 12, 0.3, "%", "The effect only happens where people use it.", "0.30 × 0.40 = **12%**. Making Echo a little better is hard. Getting use from 30% to 60% doubles the result."),
      P("AI literacy", "Everyone who uses Echo gets 45 minutes: what it can do, what it can't, how it sounds when it is wrong, and where the off switch is. The EU AI Act also expects people who work with AI to understand it. Its wording has been under revision, so check the current text."),
    ] },
  ],
};
export default c;
