export type PillarId = "fairness" | "reliability" | "safety" | "privacy" | "security" | "transparency" | "accountability" | "oversight";

export const mizan = {
  name: "Mizan",
  line: "Learn to weigh an AI before you trust it.",
  lead: "Mizan is Arabic for a balance scale. This is a lab where you deliver a real-sized AI project yourself: understand the problem, design it, build it, break it, launch it and keep it alive.",
  honest: "Every company, record and result in here is made up, and the AI systems are simulated. The industry facts have sources. The maths is real and runs in your browser. A hobby project, not work for my employer or a client. Your progress is saved in this browser and nowhere else.",
  demo: "It worked in the demo",
};

/** What goes on the scale on the opening page. */
export const evidence = ["Problem", "Data", "Tests", "Attacks", "Limits", "Monitoring"];

/** Industries that will follow. The problems are chosen, not yet written. */
export const next = [
  { name: "Healthcare", line: "The bed that is free on paper", about: "Discharge delays: notes, handovers and a patient who could have gone home yesterday." },
  { name: "Finance", line: "The honest customer who looks like a fraudster", about: "False alarms in payment checks, and the people locked out by them." },
  { name: "Retail", line: "The return that costs more than the shirt", about: "Sizes, returns and product pages that never quite tell the truth." },
  { name: "Public", line: "The form nobody finishes", about: "Benefits that people qualify for and never receive." },
];

export const pillars: Record<PillarId, { name: string; line: string }> = {
  fairness: { name: "Fairness", line: "It works as well for them as it does for you." },
  reliability: { name: "Reliability", line: "It does the same right thing tomorrow." },
  safety: { name: "Safety", line: "When it fails, nobody gets hurt." },
  privacy: { name: "Privacy", line: "It only knows what it has to." },
  security: { name: "Security", line: "It holds when somebody pushes." },
  transparency: { name: "Transparency", line: "You can see why, and how sure." },
  accountability: { name: "Accountability", line: "A person answers for it." },
  oversight: { name: "Oversight", line: "Someone can step in, and knows how." },
};

