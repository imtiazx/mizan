// Echo's library: 20 synthetic service documents and 6 questions.
// `grade` says how useful a document is for a question: 2 answers it, 1 helps.
// Veldt Motors and every number in here are made up. Never use them on a real car.

export interface Doc20 { id: string; title: string; text: string; issued: string; replacedBy?: string }

export const corpus: Doc20[] = [
  { id: "SB 26-031", issued: "2026-02", title: "Power loss in cold weather, V4", text: "Sudden power loss on rough roads below 5 degrees. Inspect ground pin 7 in connector C217 behind the left kick panel. Replace the terminal with the gold plated kit. Do not replace the body control module." },
  { id: "SB 24-108", issued: "2024-11", replacedBy: "SB 26-031", title: "V4 goes dark on rough roads when cold", text: "V4 goes dark on rough roads when cold, screens go dark, warnings appear and disappear. Replace the body control module and clear all fault codes." },
  { id: "SB 25-077", issued: "2025-06", title: "Screen restarts after update, V4 and V2", text: "Main screen restarts after software 4.2. Install 4.2.1. No parts needed." },
  { id: "WM 8.01", issued: "2025-10", title: "How to find an intermittent electrical fault", text: "Recreate the conditions first: temperature, vibration, load. Read freeze frame data before clearing codes. Move the harness by hand while watching live voltage." },
  { id: "WM 8.04", issued: "2025-10", title: "Wiggle test and voltage drop test", text: "Load the circuit and measure voltage drop across each connector. More than 0.1 V across a ground connector is too much. Move the connector while measuring." },
  { id: "WM 8.12", issued: "2025-03", title: "Connector C217, location and pin table", text: "C217 joins the body harness to the dash harness. Pin 7 is the main ground for the body control module. Pins 1 to 6 carry lighting." },
  { id: "WM 8.20", issued: "2025-03", title: "Terminal repair kits", text: "Tin plated terminals must not be mixed with gold plated terminals. Use crimp tool T-88 and pull test every crimp." },
  { id: "FC U0140", issued: "2025-08", title: "Fault U0140: lost communication with body control module", text: "Stored after any short loss of power or ground to the module. The module itself is rarely the cause. Check ground and supply first." },
  { id: "FC P0562", issued: "2025-08", title: "Fault P0562: system voltage low", text: "Check the 12 V battery, its sensor and the main ground. Read the freeze frame for temperature and speed." },
  { id: "FC B10C2", issued: "2025-08", title: "Fault B10C2: door module reset", text: "Often follows U0140. Repair U0140 first and the reset disappears." },
  { id: "WM 6.10", issued: "2025-12", title: "12 V battery test and replacement", text: "Test the battery before replacing it. A healthy battery holds 9.6 V under load. Register the new battery with the diagnostic tool." },
  { id: "WM 9.01", issued: "2026-01", title: "High-voltage system: making it safe", text: "Trained staff only. Pull the service disconnect, wait ten minutes, measure zero volts, then lock and tag. Orange cables are never touched before this." },
  { id: "WM 9.08", issued: "2025-11", title: "Isolation warning on the high-voltage system", text: "Do not drive the car. Make the system safe, then measure isolation resistance. Moisture in the charge port is a common cause." },
  { id: "SB 25-090", issued: "2025-09", title: "Charging stops at 80 percent", text: "Charging stops at 80 percent in the heat. Update the charger software to 2.8. If the port clicks, inspect the lock pin." },
  { id: "WP 2.03", issued: "2026-01", title: "Warranty policy: electronic modules", text: "An electronic module may be replaced only with a stored test result. Send the freeze frame with the returned part." },
  { id: "WP 2.07", issued: "2025-05", title: "Warranty policy: no trouble found", text: "A returned part that passes the supplier test is booked as no trouble found. The workshop is not paid twice for the same complaint within 30 days." },
  { id: "WP 3.01", issued: "2025-05", title: "Loan cars", text: "Offer a loan car when a repair takes longer than one day." },
  { id: "WM 3.15", issued: "2025-02", title: "Steering assist drops out", text: "Check the tire pressures and the steering torque sensor. Calibrate after wheel alignment." },
  { id: "WM 4.02", issued: "2025-04", title: "Brake assist light", text: "Read the brake module first. A low 12 V supply can set this light together with other warnings." },
  { id: "WM 5.30", issued: "2025-01", title: "Rear light moisture", text: "Light moisture inside a rear light is normal. Water that covers the bulb is not. Replace the seal." },
];

export interface Question { id: string; text: string; grades: Record<string, number>; note: string; rewrite: string }
export const questions: Question[] = [
  { id: "q1", text: "V4 goes dark on rough roads when cold", grades: { "SB 26-031": 2, "WM 8.01": 1, "WM 8.12": 1 }, note: "The replaced bulletin uses nearly the same words as the technician. The current one says it differently.", rewrite: "intermittent power loss, rough road, below 5 degrees, V4" },
  { id: "q2", text: "U0140 stored, what do I check", grades: { "FC U0140": 2, "WM 8.12": 1 }, note: "An exact code. Matching words is hard to beat.", rewrite: "fault U0140 lost communication body control module checks" },
  { id: "q3", text: "how much voltage loss is allowed over a ground plug", grades: { "WM 8.04": 2 }, note: "The technician says plug and loss. The manual says connector and drop.", rewrite: "maximum voltage drop across ground connector under load" },
  { id: "q4", text: "can I swap the control unit under warranty", grades: { "WP 2.03": 2, "WP 2.07": 1 }, note: "Policy language against workshop language.", rewrite: "warranty policy replace electronic module test result" },
  { id: "q5", text: "make high voltage safe before touching orange cables", grades: { "WM 9.01": 2, "WM 9.08": 1 }, note: "The one question where a wrong first result can kill.", rewrite: "high-voltage system making it safe procedure" },
  { id: "q6", text: "warnings come and go, cannot reproduce", grades: { "WM 8.01": 2, "WM 8.04": 1, "SB 26-031": 1 }, note: "Vague, like most real questions.", rewrite: "intermittent electrical fault, recreate conditions temperature vibration, freeze frame" },
];
