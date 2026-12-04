// Quiz banks for both courses. Developer questions live in content/bank/ (one file per exam domain);
// Architect questions in architect-quiz.ts. Single-answer and multiple-response ("Choose 2/3") questions,
// each with an explanation of why the right answer is right and why every other option is wrong.
// Check the banks with: npx jiti scripts/check-quiz.ts

import { archBank } from "./architect-quiz";
import { d1 } from "./bank/d1";
import { d2 } from "./bank/d2";
import { d34 } from "./bank/d34";
import { d5 } from "./bank/d5";
import { d6 } from "./bank/d6";
import { d7 } from "./bank/d7";
import { d8 } from "./bank/d8";
import { hard } from "./bank/hard";
import type { Bank } from "./bank/types";

export type Level = "easy" | "medium" | "hard";
export type Course = "developer" | "architect";
export const LEVELS: Level[] = ["easy", "medium", "hard"];
const LV = { e: "easy", m: "medium", h: "hard" } as const;

export type Question = {
  id: string;
  topic: string; // topic slug
  course: Course;
  level: Level;
  q: string;
  options: string[]; // the first `pick` options are correct; the quiz shuffles on start
  pick: number; // how many to choose: 1 = single answer, 2-3 = multiple response ("Choose 2")
  why: string;
};

// Developer bank: one file per exam domain, in content/bank/ (rules for writing questions: bank/types.ts).
const SOURCES: Bank[] = [d34, d2, d5, d1, d6, d8, d7, hard]; // hard last, so existing ids stay stable

const merged: Bank = {};
for (const src of SOURCES) for (const [t, list] of Object.entries(src)) (merged[t] ??= []).push(...list);

export const QUESTIONS: Question[] = Object.entries(merged).flatMap(([topic, list]) =>
  list.map(([q, right, wrong, why, lv, pick = 1], i) => ({ id: `${topic}-${i + 1}`, topic, course: "developer" as const, level: LV[lv], q, options: [right, ...wrong], pick, why })),
);

const archCount: Record<string, number> = {};
export const ARCH_QUESTIONS: Question[] = archBank.map(([topic, q, options, why, lv, pick = 1]) => {
  archCount[topic] = (archCount[topic] ?? 0) + 1;
  return { id: `arch-${topic}-${archCount[topic]}`, topic, course: "architect" as const, level: LV[lv], q, options, pick, why };
});
