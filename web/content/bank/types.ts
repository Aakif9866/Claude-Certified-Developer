// One quiz question as a tuple: [question, correct, others[], why, level, pick?]
//   pick = how many to choose (default 1). With pick = k, the first k-1 entries of others[] are ALSO correct.
//   level: e = easy, m = medium, h = hard
// Writing rules (checked by scripts/check-quiz.ts):
//   - every wrong option is a mistake a competent developer could really make (no joke answers)
//   - `why` says why the right answer is right AND why each wrong option is wrong, so the quiz teaches on its own
export type L = "e" | "m" | "h";
export type Tuple = [string, string, string[], string, L, number?];
export type Bank = Record<string, Tuple[]>;
