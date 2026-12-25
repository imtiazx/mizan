import { frac, math, op, row, sub, t, v } from "../../lib/formula.ts";
import { C, L, M, N, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 5, part: "Build", name: "The Listener", line: "Its hardest task is to write down nothing.",
  pages: [
    { t: "From a story to six fields", b: [
      T("The first job is the one that failed first in chapter 1. A customer talks. The Listener fills in six fields, then writes a short summary for the technician. One language model, no documents, no tools."),
      TB(["Field", "From Ines's call", "Her words"], [
        ["Symptom", "Both screens black, steering heavy", "“Both screens went black”"], ["When", "Twice this week, early morning", "“twice this week”"], ["Weather", "About minus 4 °C", "“about minus 4”"], ["Road", "Cobblestones, about 30 km/h", "“on the cobblestones, doing maybe 30”"], ["How often", "About two seconds each time", "“for about two seconds”"], ["What changed", "After the last service, unsure", "“I think”"],
      ], "The last column makes the difference. If a field has no words to point at, it must stay empty."),
      T("Look at “unsure” in the last row. A careless system drops the “I think”, and a guess becomes a fact. Everyone downstream will trust it."),
      Q("5.1", "A customer doesn't mention the weather. What should the Listener write?", [
        ["“Mild”, since that is most common", "A made-up fact in a tidy box. It will be used."],
        ["“Not stated”, and suggest that the advisor asks", "An honest gap, plus the one question that fixes it.", 1],
        ["Leave out the field", "Then nobody notices that something is missing."],
      ]),
    ] },
    { t: "Write the prompt", b: [
      T("A prompt is a job description for someone brilliant who has never worked anywhere. Below are six sentences you may or may not include. Switch them on and off and watch 360 fields."),
      L("5.2-prompt", "Get 90% right, with almost nothing made up", "90% of fields right, at most 3% invented, 800 tokens or less"),
      T("**What you just did is called an ablation**: take away one piece at a time, and see what it was worth. Most long prompts contain sentences that somebody added after one bad day, and nobody dared to remove."),
      P("Prompts are code", "Keep them in version control, with a number, an author and a reason. Change one thing at a time. Ask the model for a fixed format (a JSON schema, which is a form with named boxes), and check that format with ordinary code before anyone reads it."),
    ] },
    { t: "Count the fields", b: [
      T("How good is it? For extraction there are two ways to fail: write down something wrong, or miss something that was there. One number for each."),
      M("Precision, recall and F1", math(t("precision"), op("="), frac(v("TP"), row(v("TP"), op("+"), v("FP"))), op("  "), t("recall"), op("="), frac(v("TP"), row(v("TP"), op("+"), v("FN"))), op("  "), sub(v("F"), v("1")), op("="), frac(row(v("2"), op("·"), v("P"), op("·"), v("R")), row(v("P"), op("+"), v("R")))),
        "Precision asks: can I trust what it wrote? Recall asks: did it catch everything? You can always make one of them perfect by ruining the other, so you need both.",
        [["TP", "True positives: written and right", "297 fields"], ["FP", "False positives: written and wrong", "33 fields"], ["FN", "False negatives: it was said, and not written down", "45 fields"], ["F1", "One number for both. It stays low if either one is low", "See below"]],
        "Precision 297 / 330 = 0.90. Recall 297 / 342 = 0.87. F1 = 2 × 0.90 × 0.87 / 1.77 = 0.88.",
        "F1 treats both mistakes as equally bad. Here they aren't: an invented field misleads, a missed field only leads to one more question. So we look at precision first, and use F1 only to compare versions."),
      N("5.3", "A new prompt writes 300 fields, of which 285 are right. In the notes there were 342 fields to find. What is its recall?", 83.3, 0.7, "%", "Recall looks at what was there, not at what was written.", "285 / 342 = **83%**. Precision rose to 95%, recall fell. The new prompt has become shy."),
      Q("5.3b", "Which version do you ship?", [
        ["The old one: precision 90%, recall 87%", "The higher F1, and one of ten fields is wrong. The technician can't see which one."],
        ["The new one: precision 95%, recall 83%", "What it writes can be trusted. What it misses is visible as “not stated”, and the advisor asks. The cost of a mistake decides, not F1.", 1],
      ]),
    ] },
    { t: "Does the summary say what she said?", b: [
      T("Fields can be counted. A summary is free text, so how do you check that? You break it into single claims and tie each one to its source. Do it by hand once, and you will understand every tool that does it for you."),
      L("5.4-claims", "Check eight claims against eight lines", "Judge each claim, then find the line that was forgotten"),
      M("Faithfulness", math(t("faithfulness"), op("="), frac(t("claims the source supports"), t("all claims in the answer"))),
        "It catches invention. The industry word is hallucination: fluent text without support.",
        [["claims", "Smallest statements that can be true or false. “Dark for two seconds, twice a day” is two claims", "8 in this summary"], ["supported", "The source says the same. “Sounds plausible” doesn't count", "5 of 8"]],
        "5 / 8 = 63%. Two claims contradict her, one was invented.",
        "**High faithfulness doesn't mean complete.** The child in the back seat was missing and the score didn't move. So we also count omissions: important facts in the source that the answer never mentions. **And it doesn't mean true.** If the source is wrong, a faithful summary repeats the mistake."),
      Q("5.4b", "Someone proposes ROUGE, which counts how many words the summary shares with a perfect example. Good idea?", [
        ["Yes, it is a standard", "It was made for a different time. “Before the service” and “after the service” share nearly all words and mean the opposite."],
        ["No. Word overlap can't see the difference between before and after", "It can still warn you when a text changes a lot between versions. It can't judge meaning.", 1],
      ]),
    ] },
    { t: "Can an AI do the checking?", b: [
      T("Checking eight claims took you some minutes. Veldt has 96,000 visits. So we ask another model to be the judge. Which leads to the obvious question: **who judges the judge?**"),
      T("Three experts and the judge look at the same 240 claims. We compare."),
      L("5.5-judge", "Find out if the judge deserves its job", "Compare both instructions and look at the wrong claims it approved"),
      M("Cohen's kappa", math(v("κ"), op("="), frac(row(sub(v("p"), v("o")), op("−"), sub(v("p"), v("e"))), row(v("1"), op("−"), sub(v("p"), v("e"))))),
        "82% of claims are fine anyway. A judge that always says “fine” agrees 82% of the time and is useless. Kappa removes the agreement you would get by luck.",
        [["pₒ", "Observed agreement: how often both said the same", "0.85"], ["pₑ", "Expected agreement by chance, given how often each says “fine”", "0.75"], ["κ", "0 is luck, 1 is perfect", "0.41"]],
        "(0.85 − 0.75) / (1 − 0.75) = about 0.4. With strict instructions it is about 0.7.",
        "Rough habit: under 0.4 don't use it, from 0.6 it can help, from 0.8 it can stand in for a person. Always compare it with the kappa between **two people**. If experts only reach 0.7 with each other, don't ask a machine for 0.9."),
      S("5.5b", "Judges have habits. What helps against each?", ["Hide who wrote it", "Swap the order", "Ask for proof first", "Set a length rule"], [
        ["It prefers whichever answer it sees first", "Swap the order", "Judge twice, A before B and B before A. If the verdict flips, count it as a tie."],
        ["It likes long answers", "Set a length rule", "Tell it that length earns nothing, and check whether scores still rise with length."],
        ["It prefers text from its own model family", "Hide who wrote it", "And if you can, use a different model as judge."],
        ["It gives a score first and finds reasons later", "Ask for proof first", "Reason and quote first, verdict last. That was the strict instruction in the lab."],
      ]),
      P("Keep checking the judge", "The judge is a model too, and it changes when the provider updates it. Each month, experts judge 50 cases blind. If kappa drops, the dashboard gets a warning sign before anyone believes it."),
    ] },
    { t: "Ready for real calls", b: [
      T("In the demo, the Listener heard one calm voice. On Monday it hears wind, two languages, and a man who is angry about something else."),
      C("5.6", "Calls come in 11 languages. How do we test that?", ["Honest", "Affordable", "Fast"], [
        ["Test in English, launch in all", "The model is multilingual, says the website.", [1, 5, 5], "no", "The weakest language gets the worst service and nobody will tell you, since the reports are in that language too."],
        ["Translate the English test set by machine", "Same 150 cases, 11 languages.", [2, 4, 5], "fair", "Better than nothing. Machine translations are cleaner than real people. Good for a first look."],
        ["Real calls in the four largest languages, launch these, then add", "80 cases each, checked by native speakers.", [5, 3, 2], "pick", "Slower and true. A language without a test isn't launched. That is a sentence worth defending."],
      ], "Launching later in a language is also a fairness decision. Say it openly, with a date."),
      W("5.6b", "A colleague says: “The summaries look great, let's go.” Answer kindly, with two things you want to see first.", "You learned at least five in this chapter. Pick the two that matter most for Ines.",
        "They do read well, and that is exactly what worries me. Before we go I'd like to see two numbers. First, faithfulness on 200 real calls, checked line by line, with the claims that were wrong listed so we can read them. Second, how often an important fact is missing. The last batch forgot that a child was in the car, and nobody noticed because the text was so good.",
        ["It is friendly", "A number, not a feeling", "Mentions omissions or invention", "Says what happens next"]),
      R(
        ["NIST AI 600-1", "Confabulation", "The framework's word for confident invention. It asks you to test for it in conditions like real use, and to tell users that it happens.", "Quotes next to each field, a claim check on each summary, and one plain sentence in the app: please compare with the customer."],
        ["EU AI Act", "Article 50: tell people it is AI", "People should know when they talk to an AI system.", "If the Listener asks questions on the phone, it says in the first sentence that it is a machine, and how to reach a person."],
      ),
    ] },
  ],
};
export default c;
