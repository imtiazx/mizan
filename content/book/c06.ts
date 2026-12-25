import { frac, math, op, row, sub, sum, sup, t, v } from "../../lib/formula.ts";
import { C, L, M, MAP, N, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 6, part: "Build", name: "The Librarian", line: "The answer is on page 212. The wrong answer is on page 9, and it sounds better.",
  pages: [
    { t: "How it works, box by box", b: [
      T("Jonas types: “V4 goes dark on rough roads when cold.” Between his question and the answer there are ten steps. Go through them once. In each box, look for the sentence that starts with **what goes wrong**. The next chapter lives there."),
      MAP("rag", "The upper row runs at night, once per document. The lower row runs for every question."),
      Q("6.1", "Which row does a mistake hide in longer?", [
        ["The lower one, because it runs more often", "It runs more often, so somebody will notice."],
        ["The upper one, because a badly read document is wrong for everyone, quietly, until someone checks", "An answer can only be as good as the pieces. Most teams polish the prompt while a table is broken in the index.", 1],
      ]),
    ] },
    { t: "Cut the manual", b: [
      T("The model can't read 61,000 documents, so we cut them into pieces and send only a few. The question is where to cut. Too small, and a number loses its meaning. Too large, and the good sentence drowns."),
      L("6.2-chunks", "Cut this page so that all five questions can be answered", "Five of five facts intact, no torn sentence, and pieces of 230 characters or fewer on average"),
      T("**Overlap** repeats the end of one piece at the start of the next, so that nothing falls into the crack. It costs space, and it makes the same sentence show up twice in your results."),
      P("What good teams do", "Cut along the structure of the document: heading, step, table. Put the title and the car model on top of every piece, so that “Pin 7: 0.10 V” still knows where it came from. And keep tables whole."),
    ] },
    { t: "Search it", b: [
      T("This is a real search engine with 20 made-up documents. Start with the first question and look at what comes first. Then switch methods, rewrite, and hide what is outdated."),
      L("6.3-search", "Make search find the right page for all six questions", "Recall of 80%, no replaced bulletin in first place, at most four results"),
      TB(["Method", "Good at", "Bad at"], [
        ["**Match words** (BM25)", "Codes, part numbers, exact names", "“Plug” and “connector” are strangers to it"],
        ["**Match likeness** (vectors)", "Same meaning, other words", "Fault U0140 looks a lot like U0100"],
        ["**Combine both** (hybrid)", "Most real questions", "One more thing to tune"],
      ], "In this lab, likeness is done with word statistics in your browser. Real systems use a trained embedding model, which is much better at meaning. The lesson is the same."),
      Q("6.3b", "Why did the replaced bulletin win in the first place?", [
        ["The search engine is bad", "It did its job perfectly. That bulletin really is the best match for these words."],
        ["Similar isn't the same as valid. Nobody had told search about time", "Relevance is about words. Validity is about facts such as dates, models and countries. These belong in filters, not in hope.", 1],
      ]),
    ] },
    { t: "Did it find the right pages?", b: [
      T("Measure search by itself, before any language model gets involved. If the page isn't there, no model can save you. For each test question, experts marked the useful documents: 2 for “answers it”, 1 for “helps”."),
      M("Precision@k and recall@k", math(t("P@k"), op("="), frac(t("useful among the first k"), v("k")), op("  "), t("R@k"), op("="), frac(t("useful among the first k"), t("all useful documents"))),
        "Recall asks whether the right page is in the room. Precision asks how crowded the room is.",
        [["k", "How many results are passed on", "4"], ["useful", "Marked 1 or 2 by the experts", "3 documents for question 1"]],
        "Two of the three useful documents are among the first four. P@4 = 50%, R@4 = 67%.",
        "For RAG, recall comes first. A missing page can't be repaired later. A superfluous page can be ignored, with luck."),
      M("Mean reciprocal rank", math(t("MRR"), op("="), frac(v("1"), v("Q")), sum(v("q")), frac(v("1"), sub(t("rank"), v("q")))),
        "How far down does Jonas have to look for the first useful hit?",
        [["Q", "Number of questions", "6"], ["rank", "Place of the first useful result for question q", "1, 1, 3, 1, 2, 5"]],
        "(1 + 1 + 1/3 + 1 + 1/2 + 1/5) / 6 = 0.67.",
        "Place 1 counts 1, place 2 only half. It ignores everything after the first hit, so it fits when one page is enough."),
      M("nDCG", math(t("DCG"), op("="), sum(row(v("i"), op("="), v("1")), v("k")), frac(row(sup(v("2"), sub(v("g"), v("i"))), op("−"), v("1")), row(sub(t("log"), v("2")), op("("), v("i"), op("+"), v("1"), op(")"))), op("  "), t("nDCG"), op("="), frac(t("DCG"), t("best possible DCG"))),
        "Some pages are better than others, and early places matter more. This is the metric that knows both.",
        [["gᵢ", "Grade of the result in place i", "0, 1 or 2"], ["2ᵍ − 1", "Turns grades into value. A 2 is worth three times a 1", "0, 1, 3"], ["log₂(i + 1)", "The discount. Place 1 counts fully, place 3 half", "1, 1.58, 2, 2.32"]],
        "Order 0, 2, 1: 0/1 + 3/1.58 + 1/2 = 2.39. Best order 2, 1, 0: 3 + 0.63 = 3.63. nDCG = 0.66.",
        "1 is the perfect order. Use it to compare two search versions. To a manager, say recall."),
      N("6.4", "There are 4 useful documents for a question. Your first five results contain 3 of them. What is recall@5?", 75, 0.6, "%", "Divide by what exists, not by what you showed.", "3 of 4, so **75%**. Precision@5 would be 3 of 5, or 60%."),
      Q("6.4b", "You combine two rankings by adding 1 / (60 + place) from each. Document A is 1st and 8th. Document B is 3rd in both. Who wins?", [
        ["A, it has a first place", "1/61 + 1/68 = 0.0311."],
        ["B, two judges agree on it", "1/63 + 1/63 = 0.0317. This trick is called reciprocal rank fusion. It rewards agreement and needs no tuning, which is why everybody uses it.", 1],
      ]),
    ] },
    { t: "Was the answer any good?", b: [
      T("Now add the language model. There are four separate questions about an answer, and each has its own metric. If you mix them into one score, you can't repair anything."),
      S("6.5", "What is the problem in each answer?", ["Not faithful", "Beside the question", "Wrong citation", "Outdated source"], [
        ["The page says 0.1 V. Echo says 0.5 V", "Not faithful", "Metric: faithfulness. Does the source support each claim?"],
        ["Jonas asks how to test the pin. Echo explains the history of connectors, all of it true", "Beside the question", "Metric: answer relevance. Faithful, correct, useless."],
        ["The claim is right, the link points to a page about tires", "Wrong citation", "Metric: citation precision. The technician who checks once and finds tires won't check again."],
        ["Echo repeats bulletin SB 24-108 word for word. It was replaced in February", "Outdated source", "Metric: source freshness. Faithfulness here is 100%. Remember that whenever you see a perfect score."],
      ]),
      Q("6.5b", "Echo scores 96% faithfulness. The head of service wants to print it on a poster. What do you say?", [
        ["Congratulations", "To what exactly?"],
        ["It means that Echo rarely adds something its pages don't say. Whether those are the right pages is a second number, and that one is 81%", "Two numbers, one sentence each. The poster will be better for it.", 1],
        ["The metric is worthless", "It is very useful, for one question."],
      ]),
    ] },
    { t: "How many pages, how carefully?", b: [
      T("More pages raise recall. They also cost money and time, and they bury the good page between others. Language models tend to read the beginning and the end of a long context better than the middle."),
      C("6.6", "Recall is 71% with 4 results. What do you do?", ["Better recall", "Fast", "Cheap to run"], [
        ["Send 20 results to the model", "It will find what it needs.", [4, 2, 1], "no", "Recall goes up, and the model now reads 16 useless pages with every question. Longer answers, more mix-ups, five times the reading cost."],
        ["Fetch 20, rerank, send the best 4", "A small model reads each candidate together with the question.", [4, 3, 4], "pick", "Fetch wide, send narrow. The extra step takes about 0.4 seconds. In chapter 13 you will have to earn those back."],
        ["Buy a better embedding model", "Read all documents again with a new model.", [3, 5, 4], "fair", "Often a real gain. All 61,000 documents must be processed again, and it doesn't help with vague questions."],
        ["Tell the model to try harder", "One more line in the prompt.", [1, 5, 5], "no", "It can't read a page it never got."],
      ], "First ask which questions fail. If they are all vague ones, rewriting the question beats everything in this table."),
      P("Who may read what", "Search must respect permissions **before** it ranks. If the workshop in Turin isn't allowed to see a document, it must not appear in the results, in the answer, or in the sentence “I found something, but can't show it.”"),
      R(
        ["EU AI Act", "Article 13: transparency", "Users of high-risk systems must get enough information to understand the output and use it properly.", "Each claim links to its page, with date and version. If Echo found nothing useful, it says so."],
        ["ISO/IEC 42001", "Annex A: data for AI systems", "Know where your data comes from, how good it is, and who prepared it.", "Each piece in the index carries its document number, date, language, and the pipeline version that cut it."],
      ),
    ] },
  ],
};
export default c;
