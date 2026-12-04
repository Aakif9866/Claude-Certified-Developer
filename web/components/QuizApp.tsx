"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DOMAINS, TOPICS, getTopic } from "@/content";
import { ARCH_DOMAINS, ARCH_DOMAIN_OF, ARCH_TOPICS, getArchTopic } from "@/content/architect";
import { ARCH_QUESTIONS, LEVELS, QUESTIONS, type Course, type Level, type Question } from "@/content/quiz";
import { useQuizRuns, type QuizRun } from "@/lib/store";

type Item = { q: Question; order: number[] }; // order = shuffled indexes into q.options (indexes < q.pick are correct)
type Mode = "topic" | "domain" | "mixed" | "mock" | "retry";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const PASS = 0.72; // 720/1000
// All-or-nothing, like the exam: exactly the `pick` correct options and nothing else.
const isRight = (q: Question, a: number[] | undefined) => !!a && a.length === q.pick && a.every((i) => i < q.pick);
const toItems = (qs: Question[]): Item[] => qs.map((q) => ({ q, order: shuffle(q.options.map((_, i) => i)) }));

// Mock exam: questions per domain follow the official weights (largest remainder), backfilled if a pool runs short.
function weightedPick(bank: Question[], total: number, domains: { id: string; weight: number }[], domainOfQ: (q: Question) => string) {
  const sum = domains.reduce((a, d) => a + d.weight, 0);
  const raw = domains.map((d) => ({ id: d.id, exact: (d.weight / sum) * total }));
  const quota = new Map(raw.map((d) => [d.id, Math.floor(d.exact)]));
  let left = total - [...quota.values()].reduce((a, b) => a + b, 0);
  for (const d of [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1))) if (left-- > 0) quota.set(d.id, quota.get(d.id)! + 1);
  const shuffled = shuffle(bank);
  const picked = domains.flatMap((d) => shuffled.filter((q) => domainOfQ(q) === d.id).slice(0, quota.get(d.id)));
  const rest = shuffled.filter((q) => !picked.includes(q));
  return shuffle([...picked, ...rest.slice(0, total - picked.length)]);
}
const LEVEL_HUE: Record<Level, string> = { easy: "var(--c-sage)", medium: "var(--c-amber)", hard: "var(--c-terra)" };
const COURSE = {
  developer: { bank: QUESTIONS, topics: TOPICS, find: getTopic, base: "/topics", mock: 53, domains: DOMAINS, domainOfQ: (q: Question) => domainOf(q.topic) },
  architect: { bank: ARCH_QUESTIONS, topics: ARCH_TOPICS, find: getArchTopic, base: "/architect", mock: 60, domains: ARCH_DOMAINS, domainOfQ: (q: Question) => ARCH_DOMAIN_OF[q.topic] ?? "" },
};
const domainOf = (slug: string) => getTopic(slug)?.domain.slice(0, 2) ?? "";

export function LevelChip({ level }: { level: Level }) {
  return (
    <span className="chip" style={{ "--hue": LEVEL_HUE[level] } as React.CSSProperties}>
      {level}
    </span>
  );
}

// Animated count-up for the final score (respects reduced motion).
function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

export default function QuizApp() {
  const params = useSearchParams();
  const [runs, setRuns] = useQuizRuns();
  const [course, setCourse] = useState<Course>(params.get("course") === "architect" ? "architect" : "developer");
  const C = COURSE[course];
  const [mode, setMode] = useState<Mode>(params.get("topic") ? "topic" : "mixed");
  const [topic, setTopic] = useState(params.get("topic") ?? C.topics[0].slug);
  const [domain, setDomain] = useState("D2");
  const [level, setLevel] = useState<Level | "all">("all");
  const [items, setItems] = useState<Item[] | null>(null);
  const [answers, setAnswers] = useState<number[][]>([]);
  const [pos, setPos] = useState(0);
  const [finished, setFinished] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const lastWrong = useMemo(() => runs.find((r) => (r.course ?? "developer") === course)?.wrong ?? [], [runs, course]);
  const pool = useMemo(() => {
    let p = C.bank;
    if (mode === "topic") p = p.filter((q) => q.topic === topic);
    if (mode === "domain") p = p.filter((q) => domainOf(q.topic) === domain);
    if (mode === "retry") p = p.filter((q) => lastWrong.includes(q.id));
    if (level !== "all" && mode !== "mock") p = p.filter((q) => q.level === level);
    return p;
  }, [C, mode, topic, domain, lastWrong, level]);

  const switchCourse = (c: Course) => {
    setCourse(c);
    setTopic(COURSE[c].topics[0].slug);
    if (c === "architect" && mode === "domain") setMode("mixed");
  };

  const start = () => {
    const picked = mode === "mock" ? weightedPick(pool, C.mock, C.domains, C.domainOfQ) : shuffle(pool).slice(0, mode === "mixed" ? 20 : pool.length);
    setItems(toItems(picked));
    setAnswers(picked.map(() => []));
    setPos(0);
    setFinished(false);
    setDeadline(mode === "mock" ? Date.now() + 120 * 60_000 : null);
    setNow(Date.now());
  };

  const finish = () => {
    if (!items || finished) return;
    const perTopic: QuizRun["perTopic"] = {};
    const perLevel: NonNullable<QuizRun["perLevel"]> = {};
    const wrong: string[] = [];
    let score = 0;
    items.forEach((it, i) => {
      const ok = isRight(it.q, answers[i]);
      if (ok) score++;
      else wrong.push(it.q.id);
      const [c, n] = perTopic[it.q.topic] ?? [0, 0];
      perTopic[it.q.topic] = [c + (ok ? 1 : 0), n + 1];
      const [lc, ln] = perLevel[it.q.level] ?? [0, 0];
      perLevel[it.q.level] = [lc + (ok ? 1 : 0), ln + 1];
    });
    setRuns([{ at: Date.now(), mode, course, score, total: items.length, wrong, perTopic, perLevel }, ...runs].slice(0, 50));
    setFinished(true);
  };

  // Mock-exam countdown: submits automatically when time runs out
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });
  useEffect(() => {
    if (!deadline || finished) return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= deadline) finishRef.current();
    }, 1000);
    return () => clearInterval(t);
  }, [deadline, finished]);
  const left = deadline ? Math.max(0, deadline - now) : null;

  const reveal = mode !== "mock"; // the real exam gives no feedback, so the mock doesn't either
  const cur = items?.[pos];
  const chosen = answers[pos] ?? [];
  const pick = cur?.q.pick ?? 1;
  const answered = chosen.length === pick;

  // Single answer: replace. Multiple response: toggle, up to `pick` selections.
  const choose = (optIdx: number) => {
    if (finished || (reveal && answered)) return;
    const nextSel = pick === 1 ? [optIdx] : chosen.includes(optIdx) ? chosen.filter((x) => x !== optIdx) : chosen.length < pick ? [...chosen, optIdx] : chosen;
    setAnswers((a) => a.map((v, i) => (i === pos ? nextSel : v)));
  };
  const next = () => (items && pos < items.length - 1 ? setPos(pos + 1) : finish());

  // Keyboard: 1–5 pick, Enter / → next, ← back
  useEffect(() => {
    if (!items || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (cur && n >= 1 && n <= cur.order.length) {
        e.preventDefault();
        choose(cur.order[n - 1]);
      } else if ((e.key === "Enter" || e.key === "ArrowRight") && answered) {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" && pos > 0) setPos(pos - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ── Setup ──────────────────────────────────────────────────────────────
  if (!items) {
    const modes: { id: Mode; title: string; body: string; disabled?: boolean }[] = [
      { id: "mixed", title: "Quick mix", body: "20 random questions from every topic." },
      { id: "topic", title: "One topic", body: "Every question for a single topic." },
      ...(course === "developer" ? [{ id: "domain" as Mode, title: "One domain", body: "Focus on an exam domain, like D2 (33%)." }] : []),
      { id: "mock", title: "Mock exam", body: `${C.mock} questions, 120-minute timer, answers only at the end.` },
      { id: "retry", title: "Retry my mistakes", body: lastWrong.length ? `${lastWrong.length} questions you missed last time.` : "No mistakes saved yet.", disabled: !lastWrong.length },
    ];
    const count = mode === "mixed" ? Math.min(20, pool.length) : mode === "mock" ? C.mock : pool.length;
    return (
      <div className="space-y-8">
        <div className="inline-flex rounded-lg border border-line p-1 bg-surface" role="tablist" aria-label="Course">
          {(["developer", "architect"] as Course[]).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={course === c}
              onClick={() => switchCourse(c)}
              className={`min-h-10 px-4 rounded-md text-sm font-medium capitalize transition-all duration-200 ${course === c ? "bg-accent text-on-accent shadow" : "text-muted hover:text-fg"}`}
            >
              {c} · {COURSE[c].bank.length}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Quiz mode">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              disabled={m.disabled}
              onClick={() => setMode(m.id)}
              className={`card p-5 text-left disabled:opacity-50 disabled:cursor-not-allowed ${mode === m.id ? "!border-accent ring-1 ring-accent" : ""}`}
            >
              <p className="font-medium">{m.title}</p>
              <p className="text-sm text-muted mt-1">{m.body}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-6 items-end">
          {mode === "topic" && (
            <label className="block">
              <span className="label">Topic</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-2 block w-full sm:w-auto min-h-11 rounded-md border border-line bg-surface px-3">
                {C.topics.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {String(t.n).padStart(2, "0")} · {t.title} ({C.bank.filter((q) => q.topic === t.slug).length})
                  </option>
                ))}
              </select>
            </label>
          )}
          {mode === "domain" && course === "developer" && (
            <label className="block">
              <span className="label">Domain</span>
              <select value={domain} onChange={(e) => setDomain(e.target.value)} className="mt-2 block w-full sm:w-auto min-h-11 rounded-md border border-line bg-surface px-3">
                {DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} · {d.name} ({d.weight}%)
                  </option>
                ))}
              </select>
            </label>
          )}
          {mode !== "mock" && (
            <fieldset>
              <legend className="label">Difficulty</legend>
              <div className="mt-2 flex gap-2 flex-wrap">
                {(["all", ...LEVELS] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={level === l}
                    onClick={() => setLevel(l)}
                    style={{ "--hue": l === "all" ? "var(--accent)" : LEVEL_HUE[l] } as React.CSSProperties}
                    className={`min-h-10 px-4 rounded-full border text-sm capitalize transition-all ${level === l ? "hue-border hue-soft hue-text" : "border-line text-muted hover:text-fg"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <button type="button" className="btn btn-primary" onClick={start} disabled={!pool.length}>
            Start · {count} questions
          </button>
          <p className="label">Keys: 1–5 to answer · Enter for next</p>
        </div>
      </div>
    );
  }

  // ── Results ────────────────────────────────────────────────────────────
  if (finished) {
    const score = items.filter((it, i) => isRight(it.q, answers[i])).length;
    const pct = score / items.length;
    const passed = pct >= PASS;
    const wrongItems = items.map((it, i) => ({ it, a: answers[i] ?? [] })).filter((x) => !isRight(x.it.q, x.a));
    const byLevel = LEVELS.map((l) => {
      const idx = items.map((it, i) => (it.q.level === l ? i : -1)).filter((i) => i >= 0);
      return { l, n: idx.length, c: idx.filter((i) => isRight(items[i].q, answers[i])).length };
    }).filter((x) => x.n > 0);
    // correct/asked per topic, weakest first
    const topicMap: Record<string, { c: number; n: number }> = {};
    items.forEach((it, i) => {
      const e = (topicMap[it.q.topic] ??= { c: 0, n: 0 });
      e.n++;
      if (isRight(it.q, answers[i])) e.c++;
    });
    const byTopic = Object.entries(topicMap)
      .map(([slug, v]) => ({ slug, ...v }))
      .sort((a, b) => a.c / a.n - b.c / b.n || b.n - a.n);
    return (
      <div className="space-y-10">
        <div className={`card p-8 text-center pop ${passed ? "celebrate" : ""}`}>
          <p className="label">{passed ? "Above the pass line" : "Below the pass line (72%)"}</p>
          <p className={`mt-2 text-6xl font-medium tabular-nums ${passed ? "text-ok" : "text-bad"}`}>
            <CountUp to={Math.round(pct * 100)} />%
          </p>
          <p className="mt-2 text-muted">
            {score} of {items.length} correct
          </p>
          <div className="mt-6 h-3 rounded-full dots relative overflow-hidden max-w-md mx-auto">
            <div className={`h-full bar-grow ${passed ? "bg-ok" : "bg-bad"}`} style={{ width: `${pct * 100}%` }} />
            <div className="absolute inset-y-0 w-0.5 bg-fg" style={{ left: `${PASS * 100}%` }} title="Pass line" />
          </div>
          <div className="mt-8 flex justify-center gap-3 flex-wrap">
            {wrongItems.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const qs = wrongItems.map((w) => w.it.q);
                  setItems(toItems(qs));
                  setAnswers(qs.map(() => []));
                  setPos(0);
                  setFinished(false);
                  setDeadline(null);
                }}
              >
                Retry the {wrongItems.length} wrong
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={() => setItems(null)}>
              New quiz
            </button>
            <Link href="/progress" className="btn btn-ghost">
              See progress
            </Link>
          </div>
        </div>

        <section>
          <h2 className="label !text-accent mb-4">How you did by difficulty</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {byLevel.map(({ l, n, c }, i) => (
              <div key={l} className="card p-5 strip" style={{ "--hue": LEVEL_HUE[l] } as React.CSSProperties}>
                <div className="flex justify-between items-center">
                  <LevelChip level={l} />
                  <span className="font-mono text-sm tabular-nums">
                    {c}/{n}
                  </span>
                </div>
                <p className="mt-3 text-3xl font-medium tabular-nums hue-text">{Math.round((c / n) * 100)}%</p>
                <div className="mt-3 h-2 rounded-full dots overflow-hidden">
                  <div className="h-full hue-bar bar-grow rounded-full" style={{ width: `${(c / n) * 100}%`, animationDelay: `${i * 120}ms` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {wrongItems.length > 0 && (
          <section>
            <h2 className="label !text-accent mb-4">Review your mistakes</h2>
            <ol className="space-y-4">
              {wrongItems.map(({ it, a }) => (
                <li key={it.q.id} className="card p-5 space-y-3">
                  <div className="flex gap-3 items-start justify-between">
                    <p className="font-medium">{it.q.q}</p>
                    <LevelChip level={it.q.level} />
                  </div>
                  <p className="text-sm rounded-md bg-bad-soft px-3 py-2">{a.length === 0 ? "✕ Not answered" : `✕ You chose: ${a.map((x) => it.q.options[x]).join(" + ")}`}</p>
                  <p className="text-sm rounded-md bg-ok-soft px-3 py-2">✓ {it.q.options.slice(0, it.q.pick).join(" + ")}</p>
                  <p className="text-sm text-muted">{it.q.why}</p>
                  <Link href={`${C.base}/${it.q.topic}`} className="prose-link label">
                    Read: {C.find(it.q.topic)?.title} →
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section>
          <h2 className="label !text-accent mb-4">By topic</h2>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-line">
                  <th className="label font-normal p-3">Topic</th>
                  <th className="label font-normal p-3 text-right">Correct</th>
                  <th className="label font-normal p-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {byTopic.map(({ slug, c, n }) => (
                  <tr key={slug} className="border-b border-line last:border-0">
                    <td className="p-3">
                      <Link href={`${C.base}/${slug}`} className="prose-link">
                        {C.find(slug)?.title ?? slug}
                      </Link>
                    </td>
                    <td className="p-3 text-right tabular-nums">
                      {c}/{n}
                    </td>
                    <td className={`p-3 text-right font-mono tabular-nums ${c / n >= PASS ? "text-ok" : "text-bad"}`}>{Math.round((c / n) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <details className="card p-5 group">
          <summary className="cursor-pointer font-medium text-heading min-h-8 flex items-center justify-between">
            Every question ({items.length}) with its topic and difficulty
            <span className="text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden="true">
              ▾
            </span>
          </summary>
          <ol className="mt-4 divide-y divide-line">
            {items.map((it, i) => {
              const ok = isRight(it.q, answers[i]);
              return (
                <li key={it.q.id} className="py-3 grid grid-cols-[2rem_1.5rem_1fr] sm:grid-cols-[2rem_1.5rem_1fr_auto] gap-x-3 gap-y-1 items-start text-sm">
                  <span className="text-muted tabular-nums">{i + 1}</span>
                  <span className={ok ? "text-ok" : "text-bad"} aria-label={ok ? "Correct" : "Wrong"}>
                    {ok ? "✓" : "✕"}
                  </span>
                  <span className="line-clamp-2">{it.q.q}</span>
                  <span className="col-start-3 sm:col-start-auto flex items-center gap-2 flex-wrap sm:justify-end">
                    <Link href={`${C.base}/${it.q.topic}`} className="prose-link text-xs">
                      {C.find(it.q.topic)?.title}
                    </Link>
                    <LevelChip level={it.q.level} />
                  </span>
                </li>
              );
            })}
          </ol>
        </details>
      </div>
    );
  }

  // ── Running ────────────────────────────────────────────────────────────
  const doneCount = items.filter((it, i) => (answers[i]?.length ?? 0) === it.q.pick).length;
  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between gap-4 mb-3">
        <span className="label">
          Question {pos + 1} / {items.length}
        </span>
        {left !== null && (
          <span className={`font-mono text-sm tabular-nums ${left < 10 * 60_000 ? "text-bad" : "text-muted"}`} aria-live="polite">
            {String(Math.floor(left / 60_000)).padStart(2, "0")}:{String(Math.floor((left % 60_000) / 1000)).padStart(2, "0")} left
          </span>
        )}
      </div>
      <div className="h-1.5 rounded-full dots overflow-hidden mb-8">
        <div className="h-full rainbow-rule transition-[width] duration-500 ease-out" style={{ width: `${(doneCount / items.length) * 100}%` }} />
      </div>

      {/* Like the real exam: no topic or difficulty hints while answering. They appear in the results. */}
      <div key={cur!.q.id} className="slide-in">
        <h2 className="text-xl sm:text-2xl font-medium leading-snug">
          {cur!.q.q}
          {pick > 1 && <span className="ml-2 text-base text-accent font-normal whitespace-nowrap">(Choose {pick})</span>}
        </h2>

        <div className="mt-6 space-y-3" role={pick > 1 ? "group" : "radiogroup"} aria-label="Answers">
          {cur!.order.map((optIdx, i) => {
            const isChosen = chosen.includes(optIdx);
            const isCorrect = optIdx < pick;
            let style = "hover:border-accent hover:translate-x-1";
            if (reveal && answered) {
              if (isCorrect) style = "!border-ok bg-ok-soft";
              else if (isChosen) style = "!border-bad bg-bad-soft";
              else style = "opacity-60";
            } else if (isChosen) style = "!border-accent bg-accent-soft";
            return (
              <button
                key={optIdx}
                type="button"
                role={pick > 1 ? "checkbox" : "radio"}
                aria-checked={isChosen}
                onClick={() => choose(optIdx)}
                className={`w-full text-left rounded-lg border border-line p-4 flex gap-4 items-start transition-all duration-200 ${style}`}
              >
                <span className="font-mono text-xs text-muted border border-line rounded px-1.5 py-0.5 mt-0.5">{i + 1}</span>
                <span className="flex-1">{cur!.q.options[optIdx]}</span>
                {reveal && answered && isCorrect && <span className="text-ok" aria-label="Correct">✓</span>}
                {reveal && answered && isChosen && !isCorrect && <span className="text-bad" aria-label="Wrong">✕</span>}
              </button>
            );
          })}
        </div>

        {reveal && answered && (
          <div className="mt-6 card p-5 pop" aria-live="polite">
            <p className={`font-medium ${isRight(cur!.q, chosen) ? "text-ok" : "text-bad"}`}>{isRight(cur!.q, chosen) ? "Correct." : "Not quite."}</p>
            <p className="mt-1 text-muted">{cur!.q.why}</p>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => setPos(pos - 1)} disabled={pos === 0}>
            ← Back
          </button>
          <div className="flex gap-3">
            {mode === "mock" && (
              <button type="button" className="btn btn-ghost" onClick={finish}>
                Submit exam
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={next} disabled={!answered && mode !== "mock"}>
              {pos === items.length - 1 ? "Finish" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
