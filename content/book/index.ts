// The Automotive book, in reading order. One file per chapter.
import type { Chapter, Part } from "../../lib/book.ts";
import c01 from "./c01.ts";
import c02 from "./c02.ts";
import c03 from "./c03.ts";
import c04 from "./c04.ts";
import c05 from "./c05.ts";
import c06 from "./c06.ts";
import c07 from "./c07.ts";
import c08 from "./c08.ts";
import c09 from "./c09.ts";
import c10 from "./c10.ts";
import c11 from "./c11.ts";
import c12 from "./c12.ts";
import c13 from "./c13.ts";
import c14 from "./c14.ts";
import c15 from "./c15.ts";
import c16 from "./c16.ts";

export const chapters: Chapter[] = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14, c15, c16];
export const parts: { id: Part; line: string }[] = [
  { id: "Understand", line: "No questions. Only look." },
  { id: "Plan", line: "Decide what to build, and how you would know." },
  { id: "Build", line: "Five jobs, from one prompt to a team of agents." },
  { id: "Prove", line: "Score it, then try to break it." },
  { id: "Run", line: "Launch it, watch it, answer for it." },
];
export const book = { name: "Automotive", title: "The fault that hides", line: "A car goes dark for two seconds, four times, and nobody can find out why. Deliver the AI system that finds it." };
