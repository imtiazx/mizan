import type { ComponentType } from "react";
import { Attack } from "./Attack";
import { Chunks, Search } from "./Library";
import { Claims, Judge } from "./Reading";
import { Incident, Watch } from "./Run";
import { Line, Sure, Yourself } from "./Sorter";
import { Compare, Weigh } from "./Final";
import { Fleet, Runs, Trials } from "./Agents";
import { Score, Towers } from "./Tests";

/** Labs that need their own picture. The others are tuners, see lib/labs.ts. */
export const labs: Record<string, ComponentType<{ id: string }>> = {
  attack: Attack, chunks: Chunks, search: Search, claims: Claims, judge: Judge, incident: Incident, watch: Watch,
  line: Line, sure: Sure, yourself: Yourself, compare: Compare, weigh: Weigh, fleet: Fleet, runs: Runs, trials: Trials, score: Score, towers: Towers,
};
