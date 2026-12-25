import { frac, math, op, over, par, row, sum, sup, v } from "../../lib/formula.ts";
import { C, F, H, K, M, N, O, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 7, part: "Build", name: "When the Librarian breaks", line: "“RAG doesn't work” is not a diagnosis.",
  pages: [
    { t: "A bad Tuesday", b: [
      T("The Librarian has been in testing for three weeks. Since Tuesday the technicians say it gives strange answers. The team chat fills up: the model got worse, the prompt is bad, we should have used another database."),
      T("Everybody has an opinion, and nobody has looked. **A broken RAG system is like Ines's car.** You can replace the expensive part and hope. Or you can measure at each connector until you find the pin."),
      Q("7.1", "What is the very first thing to do?", [
        ["Try a stronger model", "That is replacing the body control module."],
        ["Collect 40 failed questions and read them, with everything the system saw at each step", "Without examples there is only gossip. Forty are enough to see the pattern, and few enough to read before lunch.", 1],
        ["Rewrite the prompt", "Perhaps later. You don't know yet if the prompt is involved."],
      ]),
    ] },
    { t: "Seven places where it can break", b: [
      T("Researchers studied three real RAG projects and sorted what went wrong into seven failure points [seven]. Here they are with Echo's examples. Open each one. For each there is a single question that proves it."),
      K(
        { t: "1. The answer isn't in the library", tag: "Missing content", body: "Jonas asks about the 2026 van. No document about it has ever been loaded. A good system says so. A bad one answers anyway.", more: [["Prove it", "Search the original files by hand"], ["Repair", "Load it, or teach Echo to say “I don't have that”"]] },
        { t: "2. The page exists, search didn't find it", tag: "Missed in the top results", body: "The right page was on place 23. Only 20 are fetched.", more: [["Prove it", "Raise k to 200 and look for its place"], ["Repair", "Rewrite the question, hybrid search, better pieces"]] },
        { t: "3. Found, but thrown out on the way", tag: "Not in the context", body: "Place 6 of 20, then the reranker or the length limit dropped it.", more: [["Prove it", "Compare the list before and after reranking"], ["Repair", "Tune the reranker, remove duplicates, raise the limit a little"]] },
        { t: "4. It was in front of the model, and the model missed it", tag: "Not extracted", body: "The page is in the prompt. The answer says there is no information. Often there was too much noise around it, or two pages disagreed.", more: [["Prove it", "Give the model only this one page"], ["Repair", "Fewer pages, best one first, a stronger model"]] },
        { t: "5. Right content, wrong form", tag: "Wrong format", body: "The app expected a list of steps and got a paragraph. The screen stays empty.", more: [["Prove it", "Check the raw output against the schema"], ["Repair", "Structured output, validation, one retry"]] },
        { t: "6. True, but not at the right level", tag: "Wrong specificity", body: "“Check the electrical connections.” Thank you.", more: [["Prove it", "Ask an expert if he could act on it"], ["Repair", "Examples in the prompt, ask back when the question is vague"]] },
        { t: "7. Half of the answer", tag: "Incomplete", body: "Three tests exist. Echo mentions one, although all three pages were there.", more: [["Prove it", "Count facts in the pages against facts in the answer"], ["Repair", "Split the question into parts, and check for completeness"]] },
      ),
      T("Points 1 to 3 are **search problems**. Points 4 to 7 are **writing problems**. No prompt can repair the first group, and no new database can repair the second. This one split saves weeks."),
    ] },
    { t: "Be the detective", b: [
      T("Six failed cases, each with what the trace shows. Which of the seven is it?"),
      S("7.3", "Where did it break?", ["1 Not in library", "2 Not found", "3 Dropped", "4 Missed by model", "5 Format", "7 Incomplete"], [
        ["Echo invents a torque value for the V6 van", "1 Not in library", "Search returned pages about other cars with low scores. A low best score is a signal: say “I don't know”.", "Best hit: score 0.21, document for V2\nBy hand: no torque table for V6 in any file"],
        ["Echo says there is no bulletin for this fault", "3 Dropped", "It was found and then lost. The length limit cut it, because two copies of one manual took its place.", "Search: SB 26-031 on place 5 of 20\nSent to model: 4 pages, two of them identical"],
        ["Echo recommends a new module for a question about voltage", "2 Not found", "Place 34, and only 20 are fetched. The technician wrote “plug”, the manual writes “connector”.", "Search: WM 8.04 on place 34\nFetched: 20"],
        ["Echo says the limit is not documented", "4 Missed by model", "It was right there, on place 3 of 4. Alone, the model gets it. So the noise did it.", "Sent to model: WM 8.04 on place 3, “more than 0.1 V is too much”\nSame question with only this page: right answer"],
        ["Empty screen in the workshop app", "5 Format", "The answer was right. The app couldn't read it.", "Answer: correct, as running text\nApp log: expected field “steps”, found none"],
        ["Echo names one of three causes for a charging stop", "7 Incomplete", "All there, one used. The question needed a list, and nobody asked for one.", "Sent to model: SB 25-090, WM 9.08, FC P0562\nAnswer uses: SB 25-090"],
      ]),
      Q("7.3b", "Of 40 failed cases, 24 are search problems, 11 are writing problems, 5 are missing documents. What do you do on Monday?", [
        ["Improve the prompt, it is quick", "It can help with 11 of 40, at best."],
        ["Work on search first, and hand the list of five missing documents to the library", "The biggest group first, and the five go to people who can write a manual page. A prompt can't.", 1],
        ["Start again with another framework", "You would carry all three problems over."],
      ]),
    ] },
    { t: "Find it in four measurements", b: [
      T("Jonas finds a bad pin by measuring along the wire. You do the same: put in something you know is right, and see if the output becomes right. If it does, the fault lies **before** that point."),
      O("7.4", "Order the four measurements, from the front of the pipeline to the end.", ["Is the answer in the original file at all?", "Is it whole and readable in one piece of the index?", "Is that piece among the fetched results, and still there after reranking?", "Given only the right piece, does the model answer correctly?"], "Start at the front. A mistake there makes everything behind it look guilty."),
      TB(["You hand over by hand", "The answer becomes right", "It stays wrong"], [
        ["The perfect page, straight to the model", "Writing is fine. The fault is in search", "The model or the prompt is the problem"],
        ["The perfect question, to the search", "Rewriting is the problem", "Pieces or index are the problem"],
        ["The perfect piece, into the index", "Reading or cutting is the problem", "Look at ranking"],
      ], "Engineers call this an oracle test. An oracle is something that is always right, and here it is you."),
      Q("7.4b", "With the perfect page the model answers 94% correctly. With search in front, 71%. How much can a better model bring at most?", [
        ["About 23 points", "That is what better search can bring."],
        ["About 6 points", "Even with perfect pages, only 6% are still wrong. The other 23 points sit in search. You now know where to spend the month.", 1],
        ["29 points", "That is both together."],
      ]),
      P("Keep the ingredients", "All of this only works if each trace stores the question, the rewritten question, the results with places and scores, what was sent to the model, and all version numbers. Without that, you are Jonas after someone cleared the fault memory."),
    ] },
    { t: "Did the fix really fix it?", b: [
      T("You add the rewriting step and run 200 test questions again, the same ones. Before: 142 right. After: 153 right. Is that better, or is it luck?"),
      T("Don't compare the totals. Compare question by question, because it is the same exam twice."),
      TB(["", "Right after", "Wrong after"], [["**Right before**", "139, says nothing", "3 broke"], ["**Wrong before**", "14 fixed", "44, says nothing"]], "Only the 17 cases that changed carry information."),
      M("McNemar's test", math(v("p"), op("="), v("2"), op("×"), sum(row(v("i"), op("="), v("0")), v("b")), par(over(v("n"), v("i"))), sup(par(frac(v("1"), v("2"))), v("n"))),
        "If the change did nothing, each changed case would be a coin toss: fixed or broken, half and half. How surprising is 14 to 3 for a fair coin?",
        [["n", "Cases that changed at all", "14 + 3 = 17"], ["b", "The smaller of the two groups", "3"], ["(n over i)", "Ways to pick i cases out of n. The bracket is not a fraction", "17 over 3 is 680"], ["p", "The chance to see such a lopsided result by luck alone", "See below"]],
        "2 × (1 + 17 + 136 + 680) / 131,072 = 0.013.",
        "Luck would do this about once in 80 tries. Usually, below 0.05 counts as real. It doesn't tell you that the change is big or worth the price. Eleven questions of 200 is 5.5 points."),
      F("coins", "Toss the coins a few thousand times. How often is luck as lopsided as our result? Then change the two numbers."),
      N("7.5", "Another fix repairs 6 cases and breaks 4. The total goes up by 2. How many cases carry information here?", 10, 0.1, "cases", "The ones that stayed the same say nothing about the change.", "6 + 4 = **10**. For 6 to 4 the test gives p = 0.75. A coin would do this all day. Don't celebrate, and read the 4 that broke."),
      T("Always open the broken ones. If all three are about high voltage, eleven points in total are not worth it."),
    ] },
    { t: "And if RAG can't do it?", b: [
      T("Sometimes everything works and it still isn't enough. The trick is to recognize **which kind of question** fails."),
      S("7.6", "What would you use instead, or in addition?", ["Database query", "Knowledge graph", "Whole document", "A person", "Fix the source"], [
        ["“How many V4s came back twice in March?”", "Database query", "Search finds texts about returns. It can't count. Let the model write a query for the case table, with read-only rights, and show the query."],
        ["“Which other cars use the connector from bulletin 26-031, and which suppliers make it?”", "Knowledge graph", "The answer hops over several facts: bulletin, connector, car, supplier. No single page holds it."],
        ["“Do steps 4 and 11 of this procedure contradict each other?”", "Whole document", "Pieces can't see each other. One manual fits into the context, so send it whole."],
        ["“Is it safe to drive home with this isolation warning?”", "A person", "Not every question should be answered by a system. Echo shows the phone number."],
        ["Answers differ, because two valid manuals disagree", "Fix the source", "No technique repairs a contradiction in the documents. RAG has just done you a favor and found it."],
      ]),
      C("7.6b", "The document pipeline fails on a public holiday. What should Echo do meanwhile?", ["Safe", "Still useful", "Honest"], [
        ["Answer from the model's own memory", "Users won't notice.", [1, 4, 1], "no", "They won't notice until someone follows advice that doesn't exist."],
        ["Use the index from yesterday and say so", "“Documents as of 24 December.”", [4, 5, 5], "pick", "One line on the screen. Bulletins change weekly, so a day matters little, and Jonas can decide."],
        ["Show plain search results without an answer", "A list of pages, like ten years ago.", [5, 3, 5], "fair", "A solid second step, if the language model is down as well."],
        ["Switch off", "“Back soon.”", [5, 1, 5], "fair", "Right for high-voltage questions. For the rest it is more careful than needed."],
      ], "This is called graceful degradation: decide in advance how to get worse, step by step."),
      H("Write it like a detective"),
      W("7.6c", "Write the short report about the bad Tuesday: what broke, how you know, what you did, how you proved it.", "Use the numbers from this chapter. The proof is what makes it a report and not an opinion.",
        "Since Tuesday, 24 of 40 failed answers came from search and 11 from writing; 5 asked for documents we don't have. With the right page given by hand the model reaches 94%, with search only 71%, so search was the problem. Technicians say “plug” where the manual says “connector”. We now rewrite each question first. On the same 200 questions this fixed 14 and broke 3, which is unlikely to be luck (p = 0.013). We read the 3 and none is about high voltage. The five missing documents were requested from the library team.",
        ["The cause, not only the symptom", "Evidence for the cause", "What changed", "A before and after on the same questions", "What is still open"]),
      R(
        ["NIST AI RMF", "Measure 4 and Manage 4: learn from failure", "Collect what goes wrong in use, find the cause, fix it, tell the people concerned, and check that the fix works.", "The seven failure points are now a drop-down field in our error list. In a month we will know which one is most common."],
      ),
    ] },
  ],
};
export default c;
