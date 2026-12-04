// Quiz bank self-check. Run: npx jiti scripts/check-quiz.ts   (exits 1 on any problem)
import { DOMAINS, getTopic } from "../content";
import { ARCH_DOMAINS, ARCH_DOMAIN_OF } from "../content/architect";
import { ARCH_QUESTIONS, QUESTIONS, type Question } from "../content/quiz";

// Throwaway wrong options the real exam never uses: they make questions easier than the exam.
const FILLER = [/friday night/i, /\b(raise|higher|lower) temperature\b/i, /be careful/i, /try harder/i, /whatever the \w+ likes/i, /ask (users|developers) nicely/i, /use capitals/i, /trust the (email|prompt)/i];
// Claims that contradict the current API (anthropic-version 2026-10-21) as verified in ch 08.
const STALE = [/change (one|temperature) or (the other|top_p)/i, /adjust temperature or top_p/i, /prefill (nudges|steers|is how)/i, /steer the reply to continue as json/i];

const errors: string[] = [];
const fail = (q: Question, msg: string) => errors.push(`${q.id}: ${msg}`);

function check(bank: Question[]) {
  const ids = new Set<string>();
  for (const q of bank) {
    if (ids.has(q.id)) fail(q, "duplicate id");
    ids.add(q.id);
    if (q.options.length < 4 || q.options.length > 5) fail(q, `${q.options.length} options (want 4-5)`);
    if (new Set(q.options).size !== q.options.length) fail(q, "duplicate option");
    if (q.pick < 1 || q.pick >= q.options.length) fail(q, `pick ${q.pick} invalid`);
    if (q.why.length < 120) fail(q, `why too short (${q.why.length} chars)`);
    for (const o of q.options.slice(q.pick)) for (const re of FILLER) if (re.test(o)) fail(q, `filler distractor "${o}"`);
    for (const t of [q.q, q.why, ...q.options.slice(0, q.pick)]) for (const re of STALE) if (re.test(t)) fail(q, `stale API claim "${t.slice(0, 60)}"`);
  }
}

// Every domain must have enough questions to fill its mock-exam quota.
function quotas(bank: Question[], total: number, domains: { id: string; weight: number }[], dom: (q: Question) => string) {
  const sum = domains.reduce((a, d) => a + d.weight, 0);
  for (const d of domains) {
    const need = Math.round((d.weight / sum) * total);
    const have = bank.filter((q) => dom(q) === d.id).length;
    if (have < need) errors.push(`mock: ${d.id} needs ${need}, bank has ${have}`);
  }
}

check(QUESTIONS);
check(ARCH_QUESTIONS);
quotas(QUESTIONS, 53, DOMAINS, (q) => getTopic(q.topic)?.domain.slice(0, 2) ?? "");
quotas(ARCH_QUESTIONS, 60, ARCH_DOMAINS, (q) => ARCH_DOMAIN_OF[q.topic] ?? "");

const multi = (b: Question[]) => b.filter((q) => q.pick > 1).length;
console.log(`developer ${QUESTIONS.length} (${multi(QUESTIONS)} multi) · architect ${ARCH_QUESTIONS.length} (${multi(ARCH_QUESTIONS)} multi)`);
if (errors.length) {
  const byKind: Record<string, number> = {};
  for (const e of errors) {
    const k = e.split(": ")[1].replace(/[("].*$/, "").trim();
    byKind[k] = (byKind[k] ?? 0) + 1;
  }
  console.log(errors.join("\n"));
  console.log("\nSummary:", byKind);
  process.exit(1);
}
console.log("quiz bank OK");
