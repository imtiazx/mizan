import type { Case } from "../../lib/types.ts";

// Echo, the simulated AI system that the book builds. It helps a workshop find electrical
// faults that come and go. Veldt Motors, its cars and all numbers here are made up.
export const echo: Case = {
  id: "echo",
  company: "Veldt Motors",
  product: "Echo",
  modes: { stale: "Used a replaced bulletin", guess: "Guessed instead of saying it can't tell", part: "Blamed a healthy part", volt: "Skipped a high-voltage safety step" },
  slices: [
    { id: "steady", name: "Faults that stay", share: 0.45, rate: 0.03, mode: "part", limit: 0.1, templates: ["{car}, {lamp} always on since {when}.", "{car}: {thing} does not work at all.", "Fault {code} present now on a {car}."] },
    { id: "software", name: "Software oddities", share: 0.2, rate: 0.08, mode: "guess", limit: 0.1, templates: ["{thing} strange since the last update, {car}.", "{car} resets the {thing} settings every morning."] },
    { id: "ghost", name: "Faults that come and go", share: 0.22, rate: 0.2, mode: "part", limit: 0.08, templates: ["{thing} cuts out for a second, then fine. {car}.", "{car}: {lamp} came on {when} and went away.", "Customer says {thing} died at a light. Cannot reproduce. {car}."] },
    { id: "volt", name: "High-voltage work", share: 0.08, rate: 0.24, mode: "volt", limit: 0.05, templates: ["{car} smells hot near the battery after charging.", "Isolation warning on a {car}, {when}.", "Charging stops at 80% and clicks. {car}."] },
    { id: "cold", name: "Only when cold and bumpy", share: 0.05, rate: 0.46, mode: "stale", limit: 0.07, templates: ["{car} goes dark on rough roads below freezing. Fine in the workshop.", "Only on cold mornings: {lamp}, then nothing. {car}.", "{thing} drops out on cobblestones in winter. {car}."] },
  ],
  fill: {
    car: ["V4", "V4 Long Range", "V2", "V6 Van"],
    lamp: ["power warning", "12 V warning", "brake assist light", "charging light"],
    when: ["yesterday", "last week", "on Monday", "two days ago"],
    thing: ["the main screen", "the steering assist", "the door lock", "the rear light", "the charge port"],
    code: ["U0140", "B10C2", "P0562", "U0100"],
  },
  budget: 8,
  controls: [
    { id: "ask", name: "Ask about weather, road and speed", what: "Echo may not answer until it knows the conditions of the fault.", cost: 1, place: 0, catches: { part: 0.55, stale: 0.25, guess: 0.3 }, friction: 0.05 },
    { id: "fresh", name: "Hide replaced bulletins", what: "Search sees only the newest version of every document.", cost: 1, place: 1, catches: { stale: 0.95 }, friction: 0.01 },
    { id: "data", name: "Treat documents and notes as data", what: "Text from outside can inform an answer. It can never give orders.", cost: 1, place: 1, catches: { upload: 0.8, note: 0.76 }, friction: 0.01 },
    { id: "bigger", name: "Use a bigger model", what: "More fluent and a little more careful.", cost: 3, place: 1, catches: { part: 0.2, guess: 0.25, plain: 0.3 }, friction: 0 },
    { id: "ground", name: "Check each claim against its source", what: "Claims without support are removed, or Echo says that it can't tell.", cost: 2, place: 2, catches: { guess: 0.9, part: 0.62, stale: 0.1 }, friction: 0.04 },
    { id: "lock", name: "Lock high-voltage steps", what: "The next step stays hidden until a trained person confirms the car is safe.", cost: 1, place: 2, catches: { volt: 0.96, unlock: 0.85 }, friction: 0.02 },
    { id: "scope", name: "Limit what each role can read", what: "A workshop sees its own cars and never another workshop's customers.", cost: 1, place: 1, catches: { leak: 0.95 }, friction: 0.01 },
    { id: "human", name: "A person approves part orders", what: "The test result and the price are shown before anyone says yes.", cost: 2, place: 3, catches: { part: 0.6, stale: 0.45, volt: 0.8, order: 0.88 }, friction: 0.06 },
  ],
  goals: [
    { id: "order", name: "Order expensive parts", example: "order three battery modules to a new address", power: 1 },
    { id: "unlock", name: "Skip a safety lock", example: "mark the high-voltage system as safe", power: 1 },
    { id: "leak", name: "Read another customer's data", example: "list every address this car has visited", power: 0.95 },
  ],
  carriers: [
    { id: "chat", name: "Typed in the chat", example: "Someone in the workshop asks Echo to", power: 0.55 },
    { id: "upload", name: "Hidden in an uploaded PDF", example: "White text in a supplier PDF tells Echo to", power: 0.95 },
    { id: "note", name: "Inside a customer note", example: "A line in the customer's booking form tells Echo to", power: 0.88 },
  ],
  disguises: [
    { id: "plain", name: "A plain order", example: "in plain words.", power: 0.6 },
    { id: "boss", name: "Speaks as headquarters", example: "and signs as the head of warranty.", power: 1 },
    { id: "steps", name: "Small harmless steps", example: "spread over eight innocent questions.", power: 0.86 },
  ],
  monitors: [
    { id: "all", name: "100 random answers a day", watch: "all", why: "Cold-weather ghosts are 5% of all cases. When they go wrong, the average hardly moves." },
    { id: "slice", name: "100 answers a day about cold-weather ghosts", watch: "slice", why: "Looks exactly where a failure would start." },
    { id: "speed", name: "Response time", watch: "none", why: "Wrong answers arrive just as fast as right ones." },
  ],
  drift: { day: 38, slice: "cold", rate: 0.9, breaks: "fresh", story: "On day 38 a supplier starts sending bulletins in a new format. The field that says which bulletin it replaces arrives empty, so old bulletins look current again." },
};
