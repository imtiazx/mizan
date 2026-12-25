import { abs, frac, math, op, row, sub, sum, sup, par, t, v } from "../../lib/formula.ts";
import { C, F, L, M, N, P, Q, R, S, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 8, part: "Build", name: "The Sorter", line: "A number is easy to make. Where you draw the line is the hard part.",
  pages: [
    { t: "Replace it, or test first?", b: [
      T("Jonas holds a control module in his hand. Should he fit it? The Sorter looks at the case and gives a score from 0 to 1: **how likely is it that the old part is healthy?** Above a certain line, Echo says: test the wiring first."),
      T("There are two ways to be wrong, and they don't cost the same."),
      TB(["", "The part was healthy", "The part was broken"], [
        ["**Echo says: test the wiring first**", "Right. Saves $790", "A detour. Costs $140 of time"],
        ["**Echo says: replace it**", "The old mistake. Costs $790", "Right"],
      ]),
      N("8.1", "If the score were a true probability, above which value should Echo say “test first”? Compare what you risk on both sides: $140 against $790.", 0.15, 0.012, "(between 0 and 1)", "Test first is worth it when p × 790 is larger than (1 − p) × 140. Solve for p.", "140 / (140 + 790) = **0.15**. Surprisingly low: with a 1 in 6 chance that the part is healthy, testing already pays. Most people would have said 0.5. **The line comes from the cost of mistakes, never from a feeling for round numbers.**"),
      F("cost", "Two costs, one crossing. Drag the line, and change what a mistake costs."),
      T("There is a catch in the question: “if the score were a true probability”. Usually it isn't. That is why you now set the line by looking at real cases."),
    ] },
    { t: "Draw the line", b: [
      T("900 past cases with known results, stacked by score. Move the line. Watch both piles, not only the total."),
      L("8.2-line", "Find a line that is cheap and treats both regions alike", "$20,000 of mistakes or less, and a gap of 5 points or less between regions"),
      T("If you got stuck: you were supposed to. With the first version no line is fair and cheap at once. **The problem wasn't the line. The Sorter was missing information.** In cold regions the stories contain “dark, sometimes” and nothing about weather, so healthy parts look suspicious. One question at the front desk moved the whole pile."),
      P("Not deciding is also a decision", "Between “surely healthy” and “surely broken” there is a zone where Echo should say “I can't tell, ask a senior colleague”. The share of cases it answers is called coverage. Less coverage, fewer mistakes. Choose the pair on purpose."),
    ] },
    { t: "The trap of accuracy", b: [
      T("Somebody presents a new version: “It is 94% accurate!” Accuracy is the share of all decisions that were right. It is the first number everyone reaches for, and often the worst."),
      M("Accuracy", math(t("accuracy"), op("="), frac(row(v("TP"), op("+"), v("TN")), t("all cases"))),
        "Fine when both kinds are equally common and both mistakes cost the same. That is rare.",
        [["TP", "Healthy part, and Echo said test first", "See the green cell in the lab"], ["TN", "Broken part, and Echo said replace", "The other green cell"], ["all cases", "TP + TN + both kinds of mistakes", "900"]],
        "Suppose only 6 of 100 cases need a high-voltage warning. A program that never warns is 94% accurate.",
        "Before you believe an accuracy, ask what a program without any brain would reach. That is the baseline. Here: 94%."),
      Q("8.3", "For the high-voltage warning, which number do you watch first?", [
        ["Accuracy", "A program that never warns gets 94%."],
        ["Precision", "How many warnings were justified. Useful against alarm fatigue, but second here."],
        ["Recall", "How many of the dangerous cases were caught. One that is missed can kill. A false alarm costs ten minutes.", 1],
      ]),
      C("8.3b", "What should do this sorting?", ["Quality here", "Cheap and fast", "Explainable", "Reads free text"], [
        ["A large language model with examples", "Ask it for a score.", [3, 1, 2, 5], "no", "It reads text beautifully. Its scores tend to jump between runs and cluster at 0.8 and 0.9. For a line that must hold still, that is awkward."],
        ["A small classic model on the Listener's fields", "Gradient boosted trees on 40,000 past cases.", [4, 5, 4, 1], "pick", "Milliseconds, nearly free, steady, and you can show which field mattered. The Listener has already done the reading. This is why the parts fit together."],
        ["A rule list by the experts", "If cold and rough and U0140, then test.", [3, 5, 5, 1], "fair", "A strong baseline and a good emergency plan. It can't grade doubt, and nobody updates list number 34."],
        ["A fine-tuned small language model", "Trained on past cases.", [4, 3, 2, 5], "fair", "Worth a try if the raw text holds clues that the six fields lose. Test it against the pick, on the same cases."],
      ], "Not everything in a generative AI project should be generative."),
    ] },
    { t: "How sure is sure?", b: [
      T("When Echo says 90%, it should be right in 9 of 10 such cases. That property is called **calibration**. It is separate from being right often. A weather service that says 30% and gets rain on 3 of 10 such days is perfectly calibrated."),
      L("8.4-sure", "Guess first, then look at the cold", "Give your estimate and find out what one line for all would cost"),
      M("Expected calibration error", math(t("ECE"), op("="), sum(v("b")), frac(sub(v("n"), v("b")), v("N")), op("×"), abs(row(sub(t("right"), v("b")), op("−"), sub(t("said"), v("b"))))),
        "To sum up the distance between promise and truth in one number.",
        [["b", "A drawer of similar confidence, such as 80 to 90%", "Five drawers"], ["n_b / N", "How full this drawer is. Full drawers count more", "Most answers land in the upper ones"], ["said", "Average confidence in this drawer", "0.96 in the top one"], ["right", "How often these answers were really right", "0.70 in the cold"]],
        "Top drawer in the cold: |0.70 − 0.96| = 0.26. Averaged over all drawers it is 0.24. In mild climates it is 0.04.",
        "Below about 0.05 you can treat scores as probabilities. The average hides groups, so always compute it per group. All climates together give 0.09, and nobody would have asked a question."),
      M("Brier score", math(t("Brier"), op("="), frac(v("1"), v("N")), sum(""), sup(par(row(v("p"), op("−"), v("y"))), v("2"))),
        "It punishes being wrong, and punishes being confidently wrong much more.",
        [["p", "What you said, between 0 and 1", "0.95"], ["y", "What happened: 1 for right, 0 for wrong", "0"], ["N", "Number of answers", "1,200"]],
        "Said 0.95 and wrong: 0.90. Said 0.55 and wrong: 0.30. Said 0.95 and right: 0.0025.",
        "0 is perfect. Always saying 50% gives 0.25, so anything above that is worse than a coin."),
      P("Repair for wrong confidence", "Learn the mapping from old cases: “when it says 96% in the cold, that means 70%.” Methods are called Platt scaling and isotonic regression. It is ten lines of code, and needs a few hundred labeled cases per group."),
    ] },
    { t: "Fair to whom?", b: [
      T("Workshops in the north are told to replace healthy parts more often. They lose money and get worse reviews. Nobody intended it. **Unfairness rarely needs a villain. It only needs a thin spot in the data.**"),
      T("There are several ways to measure it. They disagree, so you have to choose which question matters."),
      M("Equal opportunity gap", math(op("|"), sub(t("recall"), v("A")), op("−"), sub(t("recall"), v("B")), op("|")),
        "If two workshops both hold a healthy part, do they have the same chance that Echo notices?",
        [["recall A", "Healthy parts noticed in mild regions", "93%"], ["recall B", "Healthy parts noticed in cold regions", "52%"]],
        "93 − 52 = 41 points, at a line of 0.55. After asking about weather and road: 93 − 86 = 7 points.",
        "It looks only at cases that deserve help. A good choice when missing someone is the harm."),
      TB(["Measure", "Asks", "Fits when", "Careful"], [
        ["**Equal opportunity**", "Same chance for those who deserve it?", "Missing somebody is the harm", "Needs true labels"],
        ["**Demographic parity**", "Same share of yes in both groups?", "Groups should be equal by nature", "Wrong here: in the cold more parts really are healthy"],
        ["**Impact ratio**", "Smaller share divided by larger share", "A quick first look. Below 0.8 is an old warning sign from U.S. hiring rules", "Says nothing about why"],
        ["**Calibration per group**", "Does 80% mean 80% for everybody?", "People act on the score", "Can't always be satisfied together with the others"],
      ], "If groups differ in how common the problem is, these measures can't all be equal at the same time. That is a mathematical fact, not a lack of effort."),
      S("8.5", "What do you think of these repairs?", ["Good idea", "Hides the problem"], [
        ["Delete the field “region” from the input", "Hides the problem", "Tire type, language and software version still give it away, and now you can't measure the gap."],
        ["Ask the three missing questions about weather, road, speed", "Good idea", "Repairs the cause. The information was missing exactly where it was needed."],
        ["Collect more solved cases from cold regions", "Good idea", "Slow and real."],
        ["Report the average recall of both regions", "Hides the problem", "The average is 80% and nobody asks a question."],
      ]),
      R(
        ["NIST AI RMF", "Measure 2: harmful bias managed", "Check whether the system works worse for some groups, decide which difference is acceptable, and write down why.", "Limit: 5 points of recall between regions. Checked at every release and shown on the first page of the report."],
        ["EU AI Act", "Article 15: accuracy, robustness", "High-risk systems must reach a fitting level of accuracy, state it openly, and hold it over their whole life.", "We publish the numbers per region, not one number for all."],
      ),
    ] },
    { t: "And you?", b: [
      T("Before we judge a machine for being too sure of itself, let's look in the mirror. Eight statements from the chapters so far, and a few from those ahead. Say true or false **and** how sure you are."),
      L("8.6-yourself", "Find out how well calibrated you are", "Answer all eight"),
      T("There is nothing to win. But whoever has seen their own number once reads “95% confident” differently for the rest of their life."),
    ] },
  ],
};
export default c;
