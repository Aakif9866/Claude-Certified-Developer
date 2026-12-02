"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DOMAINS, TOPICS, getTopic } from "@/content";
import { QUESTIONS, type Question } from "@/content/quiz";
import { useQuizRuns, type QuizRun } from "@/lib/store";

type Item = { q: Question; order: number[] }; // order = shuffled indexes into q.options (0 is correct)
type Mode = "topic" | "domain" | "mixed" | "mock" | "retry";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const domainOf = (slug: string) => getTopic(slug)?.domain.slice(0, 2) ?? "";
const PASS = 0.72; // 720/1000

export default function QuizApp() {
  const params = useSearchParams();
  const [runs, setRuns] = useQuizRuns();
  const [mode, setMode] = useState<Mode>(params.get("topic") ? "topic" : "mixed");
  const [topic, setTopic] = useState(params.get("topic") ?? TOPICS[0].slug);
  const [domain, setDomain] = useState("D2");
  const [items, setItems] = useState<Item[] | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [pos, setPos] = useState(0);
  const [finished, setFinished] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const lastWrong = useMemo(() => runs[0]?.wrong ?? [], [runs]);
  const pool = useMemo(() => {
    if (mode === "topic") return QUESTIONS.filter((q) => q.topic === topic);
    if (mode === "domain") return QUESTIONS.filter((q) => domainOf(q.topic) === domain);
    if (mode === "retry") return QUESTIONS.filter((q) => lastWrong.includes(q.id));
    return QUESTIONS;
  }, [mode, topic, domain, lastWrong]);

  const start = () => {
    const picked = shuffle(pool).slice(0, mode === "mixed" ? 20 : mode === "mock" ? 53 : pool.length);
    setItems(picked.map((q) => ({ q, order: shuffle(q.options.map((_, i) => i)) })));
    setAnswers(picked.map(() => null));
    setPos(0);
    setFinished(false);
    setDeadline(mode === "mock" ? Date.now() + 120 * 60_000 : null);
    setNow(Date.now());
  };

  const finish = () => {
    if (!items || finished) return;
    const perTopic: QuizRun["perTopic"] = {};
    const wrong: string[] = [];
    let score = 0;
    items.forEach((it, i) => {
      const ok = answers[i] === 0;
      if (ok) score++;
      else wrong.push(it.q.id);
      const [c, n] = perTopic[it.q.topic] ?? [0, 0];
      perTopic[it.q.topic] = [c + (ok ? 1 : 0), n + 1];
    });
    setRuns([{ at: Date.now(), mode, score, total: items.length, wrong, perTopic }, ...runs].slice(0, 50));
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
  const chosen = answers[pos];
  const answered = chosen !== null && chosen !== undefined;

  const choose = (optIdx: number) => {
    if (finished || (reveal && answered)) return;
    setAnswers((a) => a.map((v, i) => (i === pos ? optIdx : v)));
  };
  const next = () => (items && pos < items.length - 1 ? setPos(pos + 1) : finish());

  // Keyboard: 1–4 pick, Enter / → next, ← back
  useEffect(() => {
    if (!items || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && cur) {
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
      { id: "domain", title: "One domain", body: "Focus on an exam domain, like D2 (33%)." },
      { id: "mock", title: "Mock exam", body: "53 questions, 120-minute timer, answers revealed only at the end." },
      { id: "retry", title: "Retry my mistakes", body: lastWrong.length ? `${lastWrong.length} questions you missed last time.` : "No mistakes saved yet.", disabled: !lastWrong.length },
    ];
    return (
      <div className="space-y-8">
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

        {mode === "topic" && (
          <label className="block">
            <span className="label">Topic</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-2 w-full sm:w-auto min-h-11 rounded-md border border-line bg-surface px-3">
              {TOPICS.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {String(t.n).padStart(2, "0")} · {t.title} ({QUESTIONS.filter((q) => q.topic === t.slug).length})
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === "domain" && (
          <label className="block">
            <span className="label">Domain</span>
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="mt-2 w-full sm:w-auto min-h-11 rounded-md border border-line bg-surface px-3">
              {DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} · {d.name} ({d.weight}%): {QUESTIONS.filter((q) => domainOf(q.topic) === d.id).length} questions
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex items-center gap-4 flex-wrap">
          <button type="button" className="btn btn-primary" onClick={start} disabled={!pool.length}>
            Start · {mode === "mixed" ? Math.min(20, pool.length) : mode === "mock" ? 53 : pool.length} questions
          </button>
          <p className="label">Keys: 1–4 to answer · Enter for next</p>
        </div>
      </div>
    );
  }

  // ── Results ────────────────────────────────────────────────────────────
  if (finished) {
    const score = answers.filter((a) => a === 0).length;
    const pct = score / items.length;
    const wrongItems = items.map((it, i) => ({ it, a: answers[i] })).filter((x) => x.a !== 0);
    return (
      <div className="space-y-10">
        <div className="card p-8 text-center pop">
          <p className="label">{pct >= PASS ? "Above the pass line" : "Below the pass line (72%)"}</p>
          <p className={`mt-2 text-6xl font-medium tabular-nums ${pct >= PASS ? "text-ok" : "text-bad"}`}>{Math.round(pct * 100)}%</p>
          <p className="mt-2 text-muted">
            {score} of {items.length} correct
          </p>
          <div className="mt-6 h-3 rounded-full dots relative overflow-hidden max-w-md mx-auto">
            <div className={`h-full bar-grow ${pct >= PASS ? "bg-ok" : "bg-bad"}`} style={{ width: `${pct * 100}%` }} />
            <div className="absolute inset-y-0 w-0.5 bg-fg" style={{ left: `${PASS * 100}%` }} title="Pass line" />
          </div>
          <div className="mt-8 flex justify-center gap-3 flex-wrap">
            {wrongItems.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const qs = wrongItems.map((w) => w.it.q);
                  setItems(qs.map((q) => ({ q, order: shuffle(q.options.map((_, i) => i)) })));
                  setAnswers(qs.map(() => null));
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

        {wrongItems.length > 0 && (
          <section>
            <h2 className="label !text-accent mb-4">Review your mistakes</h2>
            <ol className="space-y-4">
              {wrongItems.map(({ it, a }) => (
                <li key={it.q.id} className="card p-5 space-y-3" data-reveal>
                  <p className="font-medium">{it.q.q}</p>
                  {a !== null && a !== undefined && <p className="text-sm rounded-md bg-bad-soft px-3 py-2">✕ You chose: {it.q.options[a]}</p>}
                  {(a === null || a === undefined) && <p className="text-sm rounded-md bg-bad-soft px-3 py-2">✕ Not answered</p>}
                  <p className="text-sm rounded-md bg-ok-soft px-3 py-2">✓ {it.q.options[0]}</p>
                  <p className="text-sm text-muted">{it.q.why}</p>
                  <Link href={`/topics/${it.q.topic}`} className="prose-link label">
                    Read: {getTopic(it.q.topic)?.title} →
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    );
  }

  // ── Running ────────────────────────────────────────────────────────────
  const t = getTopic(cur!.q.topic)!;
  const doneCount = answers.filter((a) => a !== null).length;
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
        <div className="h-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${(doneCount / items.length) * 100}%` }} />
      </div>

      <div key={cur!.q.id} className="slide-in">
        <p className="label">
          Ch {String(t.n).padStart(2, "0")} · {t.title}
        </p>
        <h2 className="mt-3 text-xl sm:text-2xl font-medium leading-snug">{cur!.q.q}</h2>

        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answers">
          {cur!.order.map((optIdx, i) => {
            const isChosen = chosen === optIdx;
            const isRight = optIdx === 0;
            let style = "hover:border-accent";
            if (reveal && answered) {
              if (isRight) style = "!border-ok bg-ok-soft";
              else if (isChosen) style = "!border-bad bg-bad-soft";
              else style = "opacity-60";
            } else if (isChosen) style = "!border-accent bg-accent-soft";
            return (
              <button
                key={optIdx}
                type="button"
                role="radio"
                aria-checked={isChosen}
                onClick={() => choose(optIdx)}
                className={`w-full text-left rounded-lg border border-line p-4 flex gap-4 items-start transition-all duration-200 ${style}`}
              >
                <span className="font-mono text-xs text-muted border border-line rounded px-1.5 py-0.5 mt-0.5">{i + 1}</span>
                <span className="flex-1">{cur!.q.options[optIdx]}</span>
                {reveal && answered && isRight && <span className="text-ok" aria-label="Correct">✓</span>}
                {reveal && answered && isChosen && !isRight && <span className="text-bad" aria-label="Wrong">✕</span>}
              </button>
            );
          })}
        </div>

        {reveal && answered && (
          <div className="mt-6 card p-5 pop" aria-live="polite">
            <p className={`font-medium ${chosen === 0 ? "text-ok" : "text-bad"}`}>{chosen === 0 ? "Correct." : "Not quite."}</p>
            <p className="mt-1 text-muted">{cur!.q.why}</p>
            <Link href={`/topics/${t.slug}`} className="prose-link label mt-3 inline-block">
              Revisit {t.title} →
            </Link>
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
