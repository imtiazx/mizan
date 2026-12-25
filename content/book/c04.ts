import { math, op, t, v } from "../../lib/formula.ts";
import { C, F, H, K, L, M, MAP, N, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 4, part: "Plan", name: "Five jobs, five tools", line: "Choose the simplest thing that could work. Then prove that it doesn't.",
  pages: [
    { t: "One system or five?", b: [
      T("You could write one giant prompt that does everything. It would demo well. When it fails, you couldn't say where. So we split the work into jobs that can be tested one by one."),
      K(
        { t: "The Listener", tag: "Language model only", body: "Turns a story into six clean fields and a short summary. It needs no documents, because the answer is in the text in front of it. Chapter 5.", more: [["Can fail by", "Inventing, forgetting"], ["Why not RAG", "There is nothing to look up"]] },
        { t: "The Librarian", tag: "Search plus language model (RAG)", body: "Finds the right page and answers from it. RAG means retrieval augmented generation: search first, then write. Chapters 6 and 7.", more: [["Can fail by", "Finding the wrong page, or ignoring the right one"], ["Why not from memory", "Bulletins change weekly. A model's memory is from last year"]] },
        { t: "The Sorter", tag: "Classification", body: "Gives a number: how likely is it that this part is healthy? Chapter 8.", more: [["Can fail by", "Being unfair to one group, being too sure"], ["Why not a chat", "You need a number you can set a line on"]] },
        { t: "The Mechanic", tag: "Agent with tools", body: "Plans tests, reads the car's memory, orders a part. It decides its next step by itself, inside a harness. Chapter 9.", more: [["Can fail by", "Loops, skipped steps, claiming success"], ["Why an agent", "The next step depends on the last result"]] },
        { t: "The Investigators", tag: "Multi-agent", body: "Look across thousands of repairs for a common cause. Several specialists and a skeptic. Chapter 10.", more: [["Can fail by", "Agreeing with each other"], ["Why several", "Different skills, parallel work, and somebody has to disagree"]] },
      ),
      Q("4.1", "What is the biggest advantage of five parts over one giant prompt?", [
        ["It is cheaper", "Sometimes, sometimes not."],
        ["Each part can be tested, blamed and replaced on its own", "When Echo is wrong, you will know in minutes whether it heard wrong, found wrong, or concluded wrong.", 1],
        ["It uses more AI", "That would be a cost, not an advantage."],
      ]),
    ] },
    { t: "Five ways to give a model knowledge", b: [
      T("The Librarian must answer from Veldt's documents. There are five ways to do that, and people argue about them as if it were football. Let's do it with numbers."),
      C("4.2", "How should the Librarian know what Veldt knows?", ["Up to date", "Shows its source", "Cheap to run", "Easy to build"], [
        ["Prompt only", "Ask a strong model directly.", [1, 1, 4, 5], "no", "It has never seen Veldt's bulletins. It will still answer, fluently. This is your baseline, and a useful warning."],
        ["Long context", "Paste all documents into each question.", [5, 3, 1, 4], "no", "61,000 documents don't fit. For one manual of 200 pages it is a fine choice, and simpler than RAG. Always check if your problem is that small."],
        ["RAG", "Search first, then answer from the best pages.", [5, 5, 4, 2], "pick", "New bulletin tonight, usable tomorrow. Each claim can point at its page. The price: a search system you have to build, test and look after."],
        ["Fine-tuning", "Train the model on Veldt's texts.", [1, 1, 3, 1], "no", "Fine-tuning teaches a style or a format well. It is a poor way to teach facts, and a replaced bulletin can't be un-taught. Consider it later for tone, or to make a small model behave."],
        ["Knowledge graph", "Model cars, parts and faults as linked facts, and query them.", [4, 5, 4, 1], "fair", "Excellent for questions like “which cars have connector C217?” A year of work to build. If RAG fails on such questions in chapter 7, we come back to it."],
      ], "Long context and RAG also mix well: search for the right manual, then give the model the whole chapter."),
      N("4.2b", "Suppose somebody pastes 200,000 tokens of manuals into every question. There are 288,000 questions a year, and a million tokens cost $2.50. What does reading alone cost per year?", 144000, 1500, "dollars", "First the price of one question: 200,000 tokens is a fifth of a million.", "0.2 × $2.50 = $0.50 per question. Times 288,000 is **$144,000**. With RAG, a question reads about 5,000 tokens. That is $3,600 a year. A token is a piece of a word, about three quarters of one in English."),
    ] },
    { t: "Which model for which job?", b: [
      T("A big model for everything is the easy choice. Each job has a quality it must reach, and everything above that is money without benefit. Quality here means the score on **our** golden set."),
      M("Cost of one call", math(t("cost"), op("="), t("tokens"), op("×"), t("price per million"), op("/"), v("1 000 000")),
        "It looks tiny. It gets multiplied by every step, every retry and every visit.",
        [["tokens", "Pieces of text the model reads and writes", "Mechanic: 16,000 per case, since it reads everything again at each step"], ["price per million", "Set by the provider. Writing usually costs several times more than reading. We use one average", "Small $0.30, medium $2.50, large $9 (made up, in a typical range)"]],
        "Mechanic on the large model: 16,000 × 9 / 1,000,000 = $0.144. On the medium one: $0.04.",
        "Look for the job with the most tokens first. Halving a small number is a hobby."),
      L("4.3-models", "Choose five models", "Every job above its bar, for 17 cents or less per case"),
      P("Prices fall, quality jumps, models retire", "Expect to change models once or twice a year, wanted or not. Teams with a golden set do it in an afternoon. Teams without one hold meetings about feelings."),
    ] },
    { t: "Draw the whole thing", b: [
      T("This is Echo's architecture. Walk through it slowly. In a demo, only two of these boxes exist. **The other nine are the difference between a demo and a product.**"),
      MAP("arch"),
      Q("4.4", "The model provider has an outage at 9 in the morning. What does this design do?", [
        ["Echo is down until the provider is back", "It would be, without a model gateway."],
        ["The model gateway switches to a second provider, after both passed the golden set", "The second half matters. A backup you never tested is a surprise, scheduled for your worst day.", 1],
        ["The orchestrator answers by itself", "It is ordinary code. It can say “please use the manual process”, and that is a decent last resort."],
      ]),
      Q("4.4b", "Why does the check for high-voltage steps stand outside the model?", [
        ["Models can't understand high voltage", "They can describe it perfectly. That isn't the problem."],
        ["It is faster", "A little."],
        ["Whatever is written in a prompt is a request. Code outside the model is a wall", "A model follows instructions most of the time. For steps that can kill, most of the time is not a number you can sign.", 1],
      ]),
    ] },
    { t: "Where people decide", b: [
      T("“Human in the loop” is on every slide. Usually it means a person who clicks OK two hundred times a day. A real check needs three things: the person has **time**, **information** and the **power to say no**."),
      S("4.5", "How should each step run?", ["Runs alone", "Person can undo it", "Person must approve"], [
        ["Write a summary of the call", "Person can undo it", "The advisor reads it back to the customer and corrects it on the spot."],
        ["Search the library", "Runs alone", "Reading does no harm. The source is shown, so mistakes are visible."],
        ["Order a control module for 410 dollars", "Person must approve", "Money, and the exact mistake we are here to prevent. The test result stands next to the button."],
        ["Show the next high-voltage step", "Person must approve", "Life. A trained person confirms zero volts first."],
        ["Add a note to the case", "Person can undo it", "Small and reversible."],
      ]),
      Q("4.5b", "In a test, people approved 98% of all orders within three seconds. What does it tell you?", [
        ["Echo is very good", "Perhaps. You can't see it from here."],
        ["The approval step has become a reflex and protects nobody", "Mix in a few deliberately wrong suggestions and count how many get caught. That measures the check, instead of hoping.", 1],
        ["We can remove the approval step", "Then nobody checks. Repair the step first: fewer approvals, and better information."],
      ]),
      R(
        ["EU AI Act", "Article 14: human oversight", "For high-risk systems, people must be able to understand the system, notice when they trust it too much, step in, and stop it. A button isn't enough. The person needs to know when to press it.", "Approval only for two steps, so people don't get numb. And planted mistakes to test the testers."],
        ["NIST AI RMF", "Govern 3: who does what", "Write down which decisions belong to people and which to the machine, and make sure these people are trained and allowed to decide.", "The table you just sorted. It goes into the manual with names."],
      ),
    ] },
    { t: "People, time and gates", b: [
      T("Here is the plan. Tap a bar. The little diamonds are gates: a meeting where somebody can really say no. Without a possible no, it isn't a gate."),
      F("plan", "The diamonds are gates, where somebody may say no."),
      TB(["Role", "What they bring", "What happens without them"], [
        ["Product owner", "Decides, and answers for it", "Nobody can say no, so nobody does"], ["Two senior technicians", "Know what is true", "The golden set is written by people who never held a plug"], ["Evaluation engineer (you)", "Asks how we would know", "Success is declared by the person who built it"], ["AI and backend engineers", "Build it", "Slides"], ["Security and privacy", "Think like someone unfriendly", "You learn it from the news"], ["Change manager", "Gets it into daily work", "It works, and nobody uses it"],
      ]),
      H("The page that decides it"),
      W("4.6", "Write the design decision for the Librarian: what did we choose, against what, and what would change our mind?", "Engineers call this a decision record. Short is good. The last part is the most useful one.",
        "We use search plus a medium language model, because bulletins change weekly and each claim must show its page. We looked at pasting whole manuals, which costs about forty times more, and at fine-tuning, which can't forget a replaced bulletin. We will look again if more than 10% of questions need facts from several documents at once. Then a knowledge graph may be worth its price.",
        ["The choice in one sentence", "At least one option you rejected, and why", "A number or a fact, not only opinions", "What would make you change it"]),
      R(["ISO/IEC 42001", "Annex A: the AI system life cycle", "Keep a record of design choices, who made them and why, from the first idea to the day it is switched off.", "One short decision record per part. Five in total. They will save you when somebody asks “who decided this?”"]),
    ] },
  ],
};
export default c;
