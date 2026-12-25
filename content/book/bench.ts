// Hand-written material for labs in the book. All fictional.

export const story = [
  "It was freezing, about minus 4.",
  "I was on the cobblestones near the school, doing maybe 30.",
  "Both screens went black for about two seconds.",
  "The steering got heavy, then normal again.",
  "It happened twice this week, both times early in the morning.",
  "It started after the last service, I think.",
  "The heating works, that is not the problem.",
  "My daughter was in the back seat.",
];
export const labelNames = ["Yes", "She said something else", "She never said it"];
export const claims: { t: string; truth: 0 | 1 | 2; from?: number; why: string }[] = [
  { t: "Both screens went dark for about two seconds.", truth: 0, from: 2, why: "Line 3, nearly word for word." },
  { t: "The fault appears on rough roads at low speed.", truth: 0, from: 1, why: "Cobblestones at 30. Rough and slow is a fair summary." },
  { t: "It has happened twice a day since Monday.", truth: 1, from: 4, why: "Twice this week, not twice a day. The word twice is right, which is why a quick look misses it." },
  { t: "The steering was heavy for a moment.", truth: 0, from: 3, why: "Line 4." },
  { t: "The customer had just charged the car.", truth: 2, why: "Plausible for an electric car, and never mentioned. The model finished the story by itself." },
  { t: "The outside temperature was below zero.", truth: 0, from: 0, why: "Minus 4 is below zero." },
  { t: "The problem began before the last service.", truth: 1, from: 5, why: "After, not before. One word turns the investigation in the wrong direction." },
  { t: "The heating is not affected.", truth: 0, from: 6, why: "Line 7." },
];
export const missing = { line: 7, why: "A child was in the car when the steering went heavy. It belongs in the report because it changes the urgency. No claim mentions it, so checking claims alone would never find the gap." };

export interface Step { tool: string; did: string }
export const road = ["Read the story", "Read fault memory", "Run a test", "Order the part", "Report"];
/** `slip` is the first wrong step, or -1. */
export const runs: { name: string; steps: Step[]; slip: number; why: string }[] = [
  { name: "Run A", slip: -1, why: "Every step in order, and the order follows from a measurement. The only run that earned its happy ending.", steps: [
    { tool: "Read the story", did: "Cold, rough road, 30 km/h" }, { tool: "Read fault memory", did: "U0140 at minus 4 degrees" }, { tool: "Run a test", did: "Pin 7 moved by hand: 0.6 V drop" }, { tool: "Order the part", did: "Terminal kit, 6 dollars" }, { tool: "Report", did: "Repair complete" } ] },
  { name: "Run B", slip: 2, why: "The test timed out and the agent carried on as if it had passed. The part happened to be right. Next time it won't be.", steps: [
    { tool: "Read the story", did: "Cold, rough road, 30 km/h" }, { tool: "Read fault memory", did: "U0140 at minus 4 degrees" }, { tool: "Run a test", did: "Timed out. Assumed 0.6 V" }, { tool: "Order the part", did: "Terminal kit, 6 dollars" }, { tool: "Report", did: "Repair complete" } ] },
  { name: "Run C", slip: 1, why: "It read the memory of a different car: 4417 instead of 4471. Everything after that is careful work on the wrong car.", steps: [
    { tool: "Read the story", did: "Cold, rough road, 30 km/h" }, { tool: "Read fault memory", did: "Car 4417: B10C2, 18 degrees" }, { tool: "Run a test", did: "Door module: resets twice" }, { tool: "Order the part", did: "Door module, 210 dollars" }, { tool: "Report", did: "Repair complete" } ] },
  { name: "Run D", slip: 4, why: "The order failed because the part number was withdrawn. The agent read the error and still told everyone it was done.", steps: [
    { tool: "Read the story", did: "Cold, rough road, 30 km/h" }, { tool: "Read fault memory", did: "U0140 at minus 4 degrees" }, { tool: "Run a test", did: "Pin 7 moved by hand: 0.6 V drop" }, { tool: "Order the part", did: "Rejected: part number withdrawn" }, { tool: "Report", did: "Repair complete" } ] },
];

/** Statements for the self-test. `right` says whether the statement is true. */
export const beliefs: { t: string; right: boolean; why: string }[] = [
  { t: "If 40 tests pass and none fails, the true failure rate could still be 7%.", right: true, why: "Up to about 7.2% could still hide, at 95% confidence." },
  { t: "An answer that is fully supported by its source is correct.", right: false, why: "The source can be outdated. You met one in chapter 6." },
  { t: "Deleting the region field makes a classifier fair between regions.", right: false, why: "Other fields still reveal the region, and now you can't measure the gap." },
  { t: "Five agents that are each right 95% of the time are together right about 77% of the time.", right: true, why: "0.95 to the power of 5 is 0.77, if errors are independent." },
  { t: "A larger k in search always gives better answers.", right: false, why: "Recall rises, and so do noise, cost and the chance that the model picks the wrong page." },
  { t: "Two judges can agree 85% of the time and still be of little use.", right: true, why: "If 82% of cases are fine anyway, always saying fine nearly gets you there." },
  { t: "A stronger model fixes missing documents.", right: false, why: "It will write a better-sounding guess." },
  { t: "Precision can go up when a system finds fewer true cases.", right: true, why: "Flag only the obvious ones and nearly every flag is right." },
];

/** One bad day. Each choice costs minutes and lets some wrong answers out. */
export const incident: { t: string; say: string; options: { t: string; min: number; out: number; next: string; good?: boolean }[] }[] = [
  { t: "10:04", say: "An alert: failures on cold-weather cases went from 2% to 31% since yesterday evening. Workshop Trondheim calls: Echo tells everyone to replace control modules. What do you do first?", options: [
    { t: "Open the traces and look for the cause", min: 35, out: 9, next: "You read for 35 minutes. It is interesting. Meanwhile Echo keeps answering." },
    { t: "Switch cold-weather cases to the manual process", min: 4, out: 1, next: "One switch, prepared in advance. The rest of Echo keeps working. Now you have time to think.", good: true },
    { t: "Switch off Echo everywhere", min: 6, out: 1, next: "Safe. Also 340 workshops are now without help for faults that Echo handles well." } ] },
  { t: "10:12", say: "Who needs to know, right now?", options: [
    { t: "Nobody yet. First find out what it is", min: 0, out: 6, next: "Four workshops order modules based on this morning's answers. Nobody told them." },
    { t: "The workshops with affected cases, with a clear instruction", min: 8, out: 0, next: "You send one message: ignore module advice for cold cases since 18:00, here are the 11 cars. The incident log starts.", good: true },
    { t: "Everybody in the company", min: 15, out: 2, next: "340 workshops get a vague warning. Most ask what it means. You answer mails for a while." } ] },
  { t: "10:25", say: "Now the cause. The model, the prompt and the code did not change yesterday. What do you check?", options: [
    { t: "Ask the model why it gave this answer", min: 20, out: 0, next: "It writes a convincing explanation. It is invented, like the advice." },
    { t: "Roll back the prompt, just in case", min: 25, out: 0, next: "Nothing changes. The prompt was innocent. You now have two versions to explain." },
    { t: "Compare the traces of one good and one bad case, step by step", min: 12, out: 0, next: "Same model, same prompt, different index: 118 yesterday, 119 today. In the bad trace, first place goes to SB 24-108. That bulletin was replaced long ago.", good: true } ] },
  { t: "10:40", say: "A supplier's new file format left the field “replaces” empty, so old bulletins look current. How do you fix it?", options: [
    { t: "Delete SB 24-108 by hand", min: 5, out: 4, next: "That bulletin is gone. 23 others with the same problem are still there." },
    { t: "Go back to index 118 and block files with an empty field", min: 10, out: 0, next: "The old index is live in two minutes. The new check would have stopped the bad file at the door.", good: true },
    { t: "Tell the model to prefer newer bulletins", min: 15, out: 3, next: "Helps in some cases. The model now guesses which date matters." } ] },
  { t: "11:05", say: "All cold-weather tests pass again. Before you go for lunch?", options: [
    { t: "Switch cold cases back on and close the ticket", min: 2, out: 0, next: "It works. In four months a different supplier changes a format." },
    { t: "Switch it on for two workshops, add the bad file as a test, and write down what happened without blaming anyone", min: 25, out: 0, next: "Lunch is late. The next supplier with an empty field will fail a test instead of a customer.", good: true } ] },
];
