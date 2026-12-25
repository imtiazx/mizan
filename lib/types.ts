// The shape of the simulated system under test. The simulator (simulate.ts) works on this.

export type Release = "ship" | "pilot" | "hold";

export interface Slice {
  id: string;
  name: string;
  /** Share of real traffic. All slices add up to 1. */
  share: number;
  /** How often a bad answer starts to form, before any control. */
  rate: number;
  /** Which kind of failure this slice produces. */
  mode: string;
  /** The most failures this fictional organization accepts. Not a universal threshold. */
  limit: number;
  templates: string[];
}
export interface Control {
  id: string;
  name: string;
  what: string;
  cost: number;
  /** Where it stands: 0 before the model, 1 around the data, 2 after the model, 3 a person. */
  place: 0 | 1 | 2 | 3;
  /** Chance of stopping each failure mode, carrier, disguise or goal, by id. */
  catches: Record<string, number>;
  /** Share of good requests it blocks or slows down by mistake. */
  friction: number;
}
export interface Part { id: string; name: string; example: string; power: number }
export interface Monitor { id: string; name: string; watch: "all" | "slice" | "none"; why: string }

export interface Case {
  id: string;
  company: string;
  product: string;
  modes: Record<string, string>;
  slices: Slice[];
  fill: Record<string, string[]>;
  budget: number;
  controls: Control[];
  goals: Part[];
  carriers: Part[];
  disguises: Part[];
  monitors: Monitor[];
  /** Something changes after launch: one slice gets harder and one control stops working for it. */
  drift: { day: number; slice: string; rate: number; breaks: string; story: string };
}
