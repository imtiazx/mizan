import { frac, math, op, row, sup, v } from "../../lib/formula.ts";
import { C, F, L, M, MAP, N, O, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 3, part: "Plan", name: "What the data doesn't say", line: "Every record was written by a person who was busy.",
  pages: [
    { t: "Four sources, one mess", b: [
      T("Data scientists ask how much data there is. A better first question is: **who wrote it, and why?** A technician writes a repair order to get paid. Nobody wrote it to train your model."),
      MAP("sources", "Where Echo's knowledge comes from, and what it becomes."),
      Q("3.1", "9% of the documents have an empty “replaced by” field. What should the pipeline do with them?", [
        ["Treat empty as “not replaced”", "Tempting, and wrong. Empty means that nobody knows. You have just turned a question into a no."],
        ["Stop them at the door and tell the owner of the library", "It costs a week of annoying mails. Keep this answer in mind until chapter 15.", 1],
        ["Let the language model guess from the text", "Useful as a suggestion for a person who then fills the field. Not as a fact."],
      ]),
      P("Data contracts", "In production, whoever delivers data signs a small contract: these fields, this format, this often, this person to call. When a file breaks the contract, it is refused automatically. It sounds like paperwork. It is the cheapest reliability you will ever buy."),
    ] },
    { t: "Read fifty records by hand", b: [
      T("No tool replaces this hour. Six real-looking repair orders are waiting. Which ones could teach Echo something true?"),
      S("3.2", "Keep it as a training or test example, repair it, or throw it out?", ["Keep", "Repair first", "Throw out"], [
        ["RO-55120", "Keep", "Conditions, measurement, cause, proof. This is gold. There are far fewer of these than you hope.", "Dark on cobbles, -4 C. C217 pin 7 drop 0.6 V when moved.\nTerminal replaced. Road test 6 am, ok. Not back in 90 days."],
        ["RO-48811", "Throw out", "The “cause” is only the part that was changed. And the car came back after nine days. Learning from it means learning to guess.", "C/S screens go dark. CND. Replaced BCM. OK now.\n(Same car again: 9 days later)"],
        ["RO-50377", "Repair first", "A good case with a customer's name and phone number in the text. Remove them, then keep it.", "Called Mrs. Lindqvist, 070 555 01 88. Light flickers above 100 km/h.\nLoose ground at rear lamp, 0.4 V. Fixed, confirmed."],
        ["RO-51902 and RO-51903", "Throw out", "The same text copied to two cars. One of them may be true. You can't tell which.", "Moisture in charge port. Dried, sealed. Test ok.\n(Identical text on two cars, same minute)"],
        ["RO-53240", "Repair first", "Useful, but 14 V under load is impossible for this test. Probably 0.14. Ask, don't fix silently.", "Wiggle test on C217: drop 14 V at pin 7. Terminal replaced.\nNot back in 90 days."],
        ["RO-54006", "Keep", "Nothing was found, and he says so. Honest unknowns teach a system when to say “I can't tell”.", "Tested 2 h, cold chamber, no failure seen. No part replaced.\nCustomer asked to note weather and road."],
      ]),
      T("Two of six are ready to use. That is about what people find in real life."),
      R(
        ["EU AI Act", "Article 10: data and data governance", "For high-risk systems: know where the data comes from, check it for errors and gaps, and make sure it fits the people and places where the system will be used.", "Echo probably doesn't have to. We do it anyway, because the next pages show that cold regions are thin in the data."],
        ["NIST AI 600-1", "Data privacy and information integrity", "The generative AI edition of NIST's framework lists twelve risks. Two of them live here: personal data that slips into training or prompts, and wrong information that gets a second life.", "RO-50377 and RO-48811. One name removed, one false cause kept out."],
      ),
    ] },
    { t: "The truth comes late", b: [
      T("A repair looks successful on the day it is done. If the car doesn't come back for 60 days, it probably was. So for two months, **every label is a maybe.** Move the slider and watch when the truth arrives."),
      F("later", "Rose: the car came back. Mint: 60 days without trouble. Pale: nobody knows yet."),
      N("3.3", "The repair is done on day 40. The rule is 60 days without a return. A model is evaluated on day 75. How many more days until this case may be counted as a success?", 25, 0.5, "days", "When is the case finally settled? Count from day 40.", "Day 40 plus 60 is day 100. On day 75 there are **25 days** to go. Count it as a success now and your numbers look better than the truth, every single month."),
      Q("3.3b", "Which other signal could tell you earlier, with some loss of certainty?", [
        ["The technician's own rating of the repair", "Fast, and kind to itself."],
        ["The stored voltage test before and after the repair", "Same day, and it is physics. It misses faults elsewhere in the car, so it doesn't replace the 60 days. It bridges them.", 1],
        ["Whether the customer smiled", "Nice to have."],
      ]),
      P("Fast proxies and slow truth", "Live systems nearly always work with two clocks. A fast, weaker signal drives daily decisions. The slow, true one checks every month whether the fast one still deserves trust."),
    ] },
    { t: "A test that nobody has seen", b: [
      T("The golden set is a collection of cases with known answers. It decides what gets shipped, so it deserves more care than the model. Ours has 400 cases, each checked by two senior technicians. That is what the budget allows."),
      T("But 400 of what? Cold and bumpy cases are 5% of traffic. A fair sample would hold only 20 of them."),
      M("What could still hide after n clean tests", math(v("p"), op("="), v("1"), op("−"), sup(row(v("0.05")), row(v("1"), op("/"), v("n"))), op("≈"), frac(row(v("3")), row(v("n")))),
        "Zero failures in 20 tests feels like proof. This formula tells you what it really proves.",
        [["n", "Number of tests that all passed", "20 cold cases"], ["0.05", "The doubt you accept. 5% doubt means 95% confidence", "Common choice, not a law"], ["p", "The highest true failure rate that could still easily give you zero failures", "What you worry about"]],
        "20 clean tests: 1 − 0.05^(1/20) = 14%. One in seven cold-weather answers could be wrong, and your report would say 100%.",
        "The shortcut 3/n is good enough for a meeting: 20 tests, 15%. 100 tests, 3%. It is called the rule of three."),
      N("3.4", "The limit for high-voltage advice is 5% failures. How many tests must pass, without a single failure, before you may claim to be below it?", 59, 2.5, "tests", "Use the shortcut the other way round: 3 divided by the rate.", "3 / 0.05 is 60. The exact formula gives **59**. With one failure among them you would need about 93."),
      L("3.4-towers", "Share out 400 tests", "Pull every column up to its line"),
      T("Your plan is saved. In chapter 11 you will be scored with exactly these tests."),
      R(
        ["NIST AI RMF", "Measure 2: test like it will be used", "Test under conditions that look like real life, and document what you did not test. A number without its limits is an advertisement.", "Tests per kind of case, more where harm is worse. And a note: no tests yet for cars older than six years."],
      ),
    ] },
    { t: "How a test gets spoiled", b: [
      T("Leakage means that the answer has slipped into the training or the prompt. The score goes up, and nothing got better. It is the most common reason for “it was so good in the lab”."),
      S("3.5", "Fair or spoiled?", ["Fair", "Spoiled"], [
        ["Test cases are from later months than all training cases", "Fair", "Like real life. The future is never in the past."],
        ["Four visits of Ines's car: three in training, one in the test", "Spoiled", "The model has met this car. Split by car, never by visit."],
        ["The repair order field “part replaced” is part of the input", "Spoiled", "At the moment when Echo is asked, nobody knows yet what will be replaced."],
        ["Ten test cases are shown in the prompt as examples", "Spoiled", "The commonest leak with language models. Examples come from a separate small set."],
        ["Every week the team looks at failed test cases and adjusts the prompt", "Spoiled", "Slow leakage. After ten rounds the prompt is made for the test. Use a second set for daily work, and open the golden set rarely."],
      ]),
      C("3.5b", "The team wants to work on prompts daily. How do you organize the sets?", ["Honest at the end", "Useful every day", "Cheap"], [
        ["One big set for everything", "400 cases, used by all, always.", [1, 5, 5], "no", "After a month the number says how well you know the test."],
        ["Two sets: workbench and golden", "150 cases to play with, 400 locked, opened at each gate.", [5, 5, 3], "pick", "You can be careless on the workbench and strict at the gate. When the golden set has been opened too often, it becomes a workbench and you collect a new one."],
        ["No fixed set, fresh cases every week", "Always new, always checked by hand.", [4, 2, 1], "fair", "Honest, and nobody can compare March with April. Good as an extra, for finding surprises."],
      ], "Every opening of the locked set uses up a little of its honesty."),
      P("Public models have read the internet", "If your test cases were ever public, the model may have seen them. That is one reason why public rankings say little about your own problem."),
    ] },
    { t: "People in the data", b: [
      T("Echo doesn't need to know who Ines is. It needs to know that it was cold. The easiest way to protect data is to not have it."),
      TB(["Field", "Does the job need it?", "What we do"], [
        ["Name, phone, address", "No", "Removed before storage"], ["Car number", "Yes, to link visits", "Replaced by a code. One other system can turn it back"], ["Place of the fault", "The kind of road, not the street", "“Cobblestones, minus 4” stays. “Near the school on Birkeveien” goes"], ["Technician's name", "No", "Removed. We promised not to rate people"],
      ]),
      O("3.6", "A customer asks Veldt to delete her data. Put the steps in the right order.", ["Check that the request really comes from her", "Find every place: case table, index, traces, golden set", "Delete or cut the link to her in all of them", "Run the search to prove that nothing is left", "Tell her what was done"], "The second step is the hard one. If traces and test sets aren't on your list, they get forgotten, and they contain full sentences from customers."),
      Q("3.6b", "Someone suggests keeping the full phone recordings, “in case we need them later”. What do you say?", [
        ["Good idea, storage is cheap", "Storage is cheap. A leak isn't."],
        ["We keep them for 30 days for the quality check, then they are deleted automatically", "A purpose, a time limit, and a machine that does the deleting. That is what the law calls data minimization.", 1],
        ["We may never record anything", "Too strict. With consent and a purpose it can be fine."],
      ]),
      R(
        ["GDPR", "Article 5: only what you need", "Collect data for a clear purpose, take only what that purpose needs, keep it only as long as you need it. This is binding law in Europe.", "Names never reach the model. Recordings are deleted after 30 days. The purpose is written at the top of the data plan."],
        ["GDPR", "Article 35: think before you process", "If a use of data could be risky for people, assess it first and write down what you do about it.", "We do a short version, because places and times of drives can tell a lot about someone's life."],
      ),
    ] },
  ],
};
export default c;
