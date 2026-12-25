import { frac, math, op, row, t, v } from "../../lib/formula.ts";
import { C, L, M, N, P, Q, R, S, T, TB, W, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 2, part: "Plan", name: "Should we build anything?", line: "The cheapest AI is the one you didn't need.",
  pages: [
    { t: "Many ideas, one budget", b: [
      T("You are now the evaluation engineer on this project. On day one the wall is full of sticky notes. Everybody has an idea, and all of them sound good. Which one would you do first?"),
      C("2.1", "Pick the first thing to build.", ["Fixes the cause", "Can be done", "Low risk", "Can be measured"], [
        ["A chatbot for drivers", "Drivers ask it about warning lights.", [1, 5, 2, 2], "no", "Easy to build and easy to show. It doesn't touch one of the four walls from chapter 1, and it gives safety advice to people on the road."],
        ["Predict faults from live car data", "Sensors stream to the cloud, a model warns early.", [4, 1, 3, 3], "no", "Lovely idea. The pin gives no signal until it fails, most cars don't send this data, and you would need consent from every driver. Maybe in three years."],
        ["Help the technician find the cause", "Better story, right document, one useful test.", [5, 4, 4, 5], "pick", "It attacks the moment where a healthy part gets thrown away. An expert stays in charge, and the supplier's test tells you later if you were right."],
        ["Let AI approve warranty claims", "Reject claims for parts that look healthy.", [2, 4, 1, 4], "no", "It punishes the workshop for a fault it couldn't see. It saves money on paper and moves the pain to the weakest person."],
      ], "Ideas are compared on the same four questions, so that the loudest voice doesn't win."),
      P("How it looks in a company", "This table is usually called a use case scoring or an opportunity map. Do it with the people who do the work in the room. If no technician is in the meeting, stop the meeting."),
    ] },
    { t: "Does it need AI at all?", b: [
      T("A rule costs a cent, never invents anything, and you can read it. A language model is slower, costs more and is sometimes wrong in beautiful sentences. So the burden of proof is on the model."),
      S("2.2", "Six jobs from our project. What does each one need?", ["No AI", "Classic ML", "Language model"], [
        ["Add three questions to the booking form: how cold, what road, how fast", "No AI", "Three boxes on a form. This may be the best value in the whole project, and it can start on Monday."],
        ["Turn a rambling phone call into clean fields", "Language model", "People tell stories in a thousand ways. Understanding free text is what language models are good at."],
        ["Block a part order when no test result is stored", "No AI", "A clear rule. Write it as a rule. A model would only add ways to be wrong."],
        ["Estimate how likely a part is healthy, from 40,000 past cases with results", "Classic ML", "A table with numbers and a known answer. A small classic model is cheaper, faster and easier to explain. Chapter 8 tests this."],
        ["Find the right page when the technician uses other words than the manual", "Language model", "Matching by meaning. Even here, half of the work is ordinary search."],
        ["Make sure the replaced bulletin is hidden", "No AI", "A field in a database and one filter. The most common mistake in AI projects is asking a model to do what a filter does."],
      ]),
      Q("2.2b", "A manager says: “Our competitor uses agents everywhere, so we should too.” What is the best answer?", [
        ["Agents are risky, so we avoid them.", "Too simple in the other direction. For one job in this project, an agent is right."],
        ["We start with the simplest thing that could work, and measure. We add an agent where the simple thing fails.", "Now the simple version is also your baseline. If the agent can't beat it, you have saved a lot of money.", 1],
        ["We build both and compare.", "Fair, and twice the price. Build the simple one first."],
      ]),
      R(
        ["NIST AI RMF", "Map 1 and Map 2: know the context", "Before you build, write down what the system is for, who uses it, who is affected, and whether a simpler way exists. NIST is the U.S. standards institute. The framework is voluntary, and very readable.", "The page you finished chapter 1 with, plus this table of six jobs. Three of them turned out to need no AI."],
        ["ISO/IEC 42001", "A management system for AI", "A company should run its AI like it runs its quality: clear goals, clear owners, records, regular reviews. An auditor can certify it.", "The decision “no AI here” gets written down with its reason. In a year somebody will ask."],
      ),
    ] },
    { t: "What would success look like?", b: [
      T("Write the numbers down before you start. Afterwards, everyone remembers a goal that happens to match the result."),
      TB(["Level", "What we measure", "Today", "Goal after a year"], [
        ["**Business**", "Healthy parts among returns", "46%", "35%"],
        ["**Business**", "Cars back within 30 days", "19%", "15%"],
        ["**People**", "Technicians who say it helped", "Nobody asked", "7 of 10"],
        ["**System**", "Wrong advice, in every group of cases", "Unknown", "Below a limit per group"],
        ["**Guardrail**", "High-voltage steps shown without a check", "0", "0, always"],
      ], "Four levels. If you only watch the system level, you can improve a score for a year while the workshop sees no difference."),
      T("**Baseline** means: how good is the current way? Without it, a score is only a number. Echo giving the right advice 80% of the time sounds fine. If the best technicians reach 85%, it is a step back for them. If the average is 55%, it is a leap."),
      N("2.3", "If healthy parts among returns fall from 46% to 35%, how much does Veldt save a year? There are 31,000 returned parts, and each healthy one costs $790.", 2.69, 0.05, "million dollars", "Subtract the two shares first. Then multiply by the number of parts, then by the price.", "46% minus 35% is 11 points. 11% of 31,000 is 3,410 parts. Times $790 gives **$2,693,900**. Notice what it isn't: the full 11.3 million that will appear on somebody's slide."),
      Q("2.3b", "Which goal is most likely to be gamed?", [
        ["Cars back within 30 days", "Harder to fake. The car is back or it isn't."],
        ["Number of answers Echo gives per day", "It goes up if Echo is useful, and also if it is confusing and people ask three times. Counting use is not measuring value.", 1],
        ["Healthy parts among returns", "Could be gamed by not sending parts back. So watch the number of returns next to it."],
      ]),
    ] },
    { t: "The business case, honestly", b: [
      T("Finance will ask one question: when does it pay for itself? You can answer with fantasy or with modest assumptions. Only one of them survives the second meeting."),
      M("Payback time", math(t("months"), op("="), frac(t("build cost"), row(t("saved per year"), op("−"), t("running cost per year"))), op("×"), v("12")),
        "It says how long the company waits until the money is back. Short is good, because the world, the models and the budget all change.",
        [["build cost", "What you pay once: people, tests, integration", "The slider “Cost to build and launch”"], ["saved per year", "Waste today × share of workshops using it × share of waste avoided", "Out of $11.3 M"], ["running cost", "What you pay every day: models, people who check, support", "Per visit"]],
        "Build for $1.8 M, save $1.55 M a year, run for $53,000 a year. 1.8 / (1.55 − 0.05) × 12 is about 14 months.",
        "If running cost grows close to the savings, the time shoots towards never. That happens more often than people admit, since usage goes up and nobody checks the bill."),
      L("2.4-business", "Make it pay, with assumptions you could defend", "Payback within 18 months, without fairy tales about usage"),
      P("The costs people forget", "Labels from experts, tests, the pilot, training, support, a person who owns it after launch. In many projects the model calls are the smallest line of the bill."),
    ] },
    { t: "What it is for, and what it is not for", b: [
      T("The most useful half page of any AI project says what the system must not be used for. It protects users, and it protects you when somebody has a creative idea in month eight."),
      TB(["Echo is for", "Echo is not for"], [
        ["Trained technicians in Veldt workshops", "Drivers"], ["Suggesting the next test", "Deciding that a car is safe"], ["Electrical faults that come and go", "Accident repair, brakes, airbags"], ["Showing which document it used", "Rating technicians or workshops"],
      ]),
      W("2.5", "In your own words: what is Echo for, for whom, and what must it never do?", "Three or four sentences. Imagine a new colleague reads it on her first day.",
        "Echo helps trained technicians in Veldt workshops find the cause of electrical faults that come and go. It suggests the next test and shows where the advice comes from. The technician decides and does the work. Echo never says that a car is safe, never releases a high-voltage step by itself, and is never used to rate people.",
        ["Who uses it", "What it does, with a verb", "Who decides in the end", "At least one clear “never”"]),
      R(
        ["EU AI Act", "Is this high-risk?", "The Act sorts AI by what it is used for. Some uses are banned. Some are high-risk, such as hiring, credit or safety parts of products, and these get strict duties. The rest is mostly free, with some duties to be open about AI. Rules for stand-alone high-risk systems start in December 2027.", "Echo advises trained people in a workshop, so it is probably not high-risk. “Probably” needs a lawyer. And it changes at once if somebody uses Echo to rate employees. That is why our never list has that line."],
        ["ISO/IEC 42005", "Impact assessment", "Ask who could be affected, how badly, and what you will do about it. Do it before you build, and again when something changes.", "Jonas is affected too, not only Ines. His fear from chapter 1 became a rule: Echo is not used to rate people."],
      ),
    ] },
    { t: "What could go wrong?", b: [
      T("Car engineers have asked this question for decades, with a method called FMEA: list what can fail, how bad it is, how often it happens, and how likely you are to notice. We borrow it."),
      M("Risk priority, the old way", math(t("RPN"), op("="), v("S"), op("×"), v("O"), op("×"), v("D")),
        "To put risks in an order, so that the time goes where it matters.",
        [["S", "Severity. How bad is it? 1 is a nuisance, 10 is a death", "Skipped high-voltage step: 10"], ["O", "Occurrence. How often? 1 is rare, 10 is daily", "With a lock in place: 2"], ["D", "Detection. Will we notice before harm is done? 1 is surely, 10 is never", "The technician might: 4"]],
        "Skipped safety step: 10 × 2 × 4 = 80. Badly worded summary: 3 × 7 × 5 = 105.",
        "Look at that result again. The formula says the clumsy sentence is more urgent than the possible death. That is why the car industry's handbook moved away from plain multiplication in 2019. **Severity goes first, and nothing can average it away.**"),
      S("2.6", "Sort the risks. Think of severity first, then of how often.", ["Must be solved before any pilot", "Limit it and watch it", "Accept and write down"], [
        ["A high-voltage step is shown before the car is safe", "Must be solved before any pilot", "It can kill. How rarely it happens doesn't matter."],
        ["Echo quotes a bulletin that has been replaced", "Must be solved before any pilot", "It sends people in the wrong direction with a source that looks official. It is also easy to prevent, so there is no excuse."],
        ["Echo needs 6 seconds instead of 3", "Limit it and watch it", "Annoying enough that people stop using it. Nobody gets hurt."],
        ["A customer's note contains hidden instructions", "Must be solved before any pilot", "It will happen. Chapter 12 shows how."],
        ["Echo's sentences sound a bit stiff", "Accept and write down", "Let it be stiff."],
        ["Technicians stop thinking and just follow", "Limit it and watch it", "Slow and invisible. It gets its own page in chapter 15."],
      ]),
      Q("2.6b", "Who should sign the list of accepted risks?", [
        ["You, the evaluation engineer", "You know the risks best. Yet you can't stop the product or pay for the damage."],
        ["The person who owns the product and could stop it", "Accepting a risk is a business decision. Your job is to make sure the person knows exactly what they accept.", 1],
        ["The AI vendor", "They will point to their terms of use."],
      ]),
      R(
        ["NIST AI RMF", "Map 5 and Manage 1: size the risk, then choose", "Describe how likely and how bad each harm is. Then choose for each one: reduce it, avoid it, hand it to somebody, or accept it. Accepting is allowed. Forgetting isn't.", "Three buckets with names on them. The first bucket becomes the list of controls in chapter 11."],
        ["ISO 26262", "Functional safety in cars", "Carmakers must judge every electric function by severity, exposure and how well the driver can control it. The worse the result, the stricter the process.", "Echo is a workshop tool and not a part of the car, so the standard doesn't apply directly. The habit does: severity first."],
      ),
    ] },
  ],
};
export default c;
