import { F, G, H, K, MAP, T, TB, type Chapter } from "../../lib/book.ts";

const c: Chapter = {
  n: 1, part: "Understand", name: "The car that behaves for the doctor", line: "One car, four visits, and nobody finds anything.",
  pages: [
    { t: "Monday, minus 4 degrees", b: [
      T("Ines drives her daughter to school. The street is old cobblestone, the morning is icy. At 31 km/h both screens go black and the steering turns heavy. She holds the wheel harder. Two seconds later everything is back, as if nothing had happened."),
      F("night", "The car is a Veldt V4. Veldt Motors, Ines and all their numbers are invented for this book. The problem is not."),
      T("She takes the car to the workshop. There it works perfectly. They change a part to be safe. A week later it goes dark again, on the same street."),
      TB(["Day", "What happened", "What it cost"], [
        ["1", "First blackout. Workshop finds nothing, clears the warnings.", "Half a day"],
        ["9", "It happens again. New body control module.", "$790"],
        ["22", "Again. New 12 V battery.", "$310"],
        ["36", "Again. New main screen. A loan car for six days.", "$1,420"],
        ["47", "An old technician moves one plug by hand while watching the voltage. A pin is worn.", "**$6**"],
      ], "47 days. Three healthy parts in the bin. The real fault costs 6 dollars."),
      T("Take your time with this chapter. **There are no questions in it.** Most AI projects that fail were built well, for a problem that nobody had understood."),
    ] },
    { t: "What happens today", b: [
      T("Before anyone says the word AI, walk the path of one complaint. Follow the arrows from the top left. Each row is a person, and most trouble starts where an arrow crosses from one row to another."),
      MAP("asis", "The process as it is today. The rose boxes are where time, money or evidence gets lost."),
      T("Notice two things. Nobody in this picture is lazy or stupid. And the supplier's result, the one piece of truth in the whole story, never reaches the person who could learn from it."),
    ] },
    { t: "Why it works in the workshop", b: [
      T("Here is the physics, and you can feel it yourself. A connector is a metal pin held by a spring. Each bump rubs the pin by a hair's width. After two years there is a dark powder between the metals that doesn't conduct well. In connector studies this is called fretting, and vibration and temperature changes drive it [fret]."),
      T("Cold makes the metal shrink a little. The spring grips less. Now add cobblestones."),
      F("fault", "Try three things. Press **On Ines's street**. Go back **In the workshop**, where all is fine. Then grab the pin in the picture and shake it with your mouse."),
      T("That is the whole mystery. **The workshop is warm and stands still, and so it removes the two things the fault needs.** They aren't looking badly. They are looking in the one place where it can't be seen."),
      H("Words you will meet again"),
      G(["Intermittent fault", "A fault that comes and goes. The opposite is a hard fault, which stays."], ["Freeze frame", "A snapshot the car stores with a warning: temperature, speed, voltage. Clearing the warnings deletes it."], ["Connector C217, pin 7", "Our villain. The ground pin of the control module. No ground, no module."]),
    ] },
    { t: "How a story loses its facts", b: [
      T("Ines gave a perfect report. She said when, where, how cold, how fast, how often and since when. Now listen to what is left after each desk."),
      F("whisper", "Same car, same morning, five people."),
      T("The form had one box and no question about the weather. So the most important fact had nowhere to go. **This is the first place where a machine that listens well could help**, and it has nothing to do with being clever about cars."),
    ] },
    { t: "How big is it?", b: [
      T("One car is an anecdote. So what happens across a year? Here is what Veldt found when it tested every returned electronic part properly."),
      F("returns", "Move over the dots to test parts one by one. Each dot stands for 100 parts."),
      T("Real carmakers have the same problem. The figures below come from public sources, not from Veldt."),
      K(
        { t: "Often not fixed at the first visit", tag: "Customers", body: "In a large U.S. study, 12% of repairs were not right after the first visit. In 30% of those cases, the work simply didn't solve the problem. Only half of those customers said they would surely come back [jd]." },
        { t: "Healthy parts come back as broken", tag: "Parts", body: "Between 30% and 70% of returned electronic parts are commonly reported to have no fault [ntf]. The industry has its own name for it: no trouble found, or NTF." },
        { t: "Billions in repairs under warranty", tag: "Money", body: "Carmakers worldwide paid about 66 billion dollars in warranty claims in 2025, roughly a tenth more than the year before [ww]. Nobody publishes how much of it paid for healthy parts." },
        { t: "The people who could learn don't hear about it", tag: "Knowledge", body: "In an industry survey, 61% of suppliers named NTF as a leading reason for their warranty cost, and 75% said carmakers don't share enough information to find the cause [survey]." },
      ),
    ] },
    { t: "Who is hurt by it", b: [
      T("A problem statement that only talks about money is half a statement. Open each person. Everything we build later has to make sense to all five."),
      K(
        { t: "Ines, the driver", tag: "Safety and trust", body: "She drives a car that goes dark, and she can't prove it. After the third visit she starts to doubt herself. She wants to be believed.", more: [["Loses", "47 days, and trust"], ["Fears", "That it happens on the motorway"]] },
        { t: "Jonas, the technician", tag: "Skill and pay", body: "He is paid 0.8 hours for a diagnosis that needs three. Guessing is not laziness. The system pays for guessing.", more: [["Loses", "Unpaid hours, and pride in his work"], ["Fears", "A computer that tells him what to do and is wrong"]] },
        { t: "The workshop owner", tag: "Time", body: "Each comeback blocks a lift for half a day and earns nothing, since the same complaint isn't paid twice.", more: [["Loses", "About 18,000 repeat visits a year across Veldt's workshops"]] },
        { t: "The supplier", tag: "Reputation", body: "Tests healthy parts all day and gets the bill for some of them.", more: [["Loses", "Money, and the chance to learn what is really wrong"]] },
        { t: "The people who drive the other 60 cars", tag: "The ones nobody counts", body: "The pin was damaged in the factory, on many cars, in the same few weeks. Someone out there has the same fault and doesn't know yet.", more: [["Loses", "Unknown. That is the worst number on this page"]] },
      ),
    ] },
    { t: "Why nobody has fixed it", b: [
      T("Smart people have worked on this for thirty years. So be suspicious of anyone who says it is easy, including me. Four walls stand in the way, and each one asks for a different kind of help."),
      TB(["The wall", "Why it stands", "What would help"], [
        ["**The fault hides**", "It needs cold and shaking. The workshop has neither.", "The conditions, asked for at the first call"],
        ["**The knowledge is scattered**", "61,000 documents. The right one uses other words than the technician, and an outdated one sounds more fitting.", "Search that understands both and knows what is current"],
        ["**The feedback arrives late, or never**", "The supplier's verdict comes six weeks later, to another department.", "Closing the loop, so that a past mistake warns the next technician"],
        ["**Each workshop sees one car**", "Sixty cars with the same fault look like sixty different bad days.", "Somebody who looks at all of them together"],
      ], "Only some of this needs AI. The form with one box doesn't. Remember that in the next chapter."),
      T("Carmakers and suppliers agree on where it starts. Their joint warranty principles put a correct diagnosis at the first visit in the center [clepa]. It is easy to write and hard to do."),
    ] },
    { t: "The problem on one page", b: [
      T("This is what you take with you. A good problem statement has no solution in it. Try to find the word AI below."),
      G(
        ["What happens", "Electrical faults that come and go can't be seen in the workshop. Technicians replace the most suspicious part, and it is often healthy."],
        ["To whom", "Drivers, technicians, workshop owners, suppliers. Drivers in cold regions far more than others."],
        ["How often", "14,260 of 31,000 returned parts a year were healthy. 19 of 100 cars were back within 30 days."],
        ["What it costs", "$11.3 million a year in parts, labor and loan cars. Plus trust, which has no line in the budget."],
        ["Why it lasts", "The conditions get lost at the front desk, the knowledge is scattered, and the truth arrives late and elsewhere."],
        ["How we will know it is better", "Fewer healthy parts among the returns, fewer cars back within 30 days, and no new danger for anyone."],
        ["What must never happen", "A technician hurt at a high-voltage system because a screen said go on."],
      ),
      H("And this is the road ahead"),
      T("From here to the end you deliver this project. This map is the whole life of an AI system, from the first idea to running it for years. It is also the table of contents."),
      MAP("life"),
      T("When you are ready, turn the page. From now on it is your project."),
    ] },
  ],
};
export default c;
