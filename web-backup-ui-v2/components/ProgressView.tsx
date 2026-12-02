"use client";

import Link from "next/link";
import { LAYERS, TOPICS, getTopic } from "@/content";
import { ARCH_TOPICS, getArchTopic } from "@/content/architect";
import { LevelChip } from "./QuizApp";
import { LEVELS } from "@/content/quiz";
import { clearAllLocal, useDone, useQuizRuns } from "@/lib/store";

export default function ProgressView() {
  const [done, setDone] = useDone();
  const [runs, setRuns] = useQuizRuns();

  // accuracy per topic across every saved run
  const acc: Record<string, [number, number]> = {};
  runs.forEach((r) =>
    Object.entries(r.perTopic).forEach(([slug, [c, n]]) => {
      const [ac, an] = acc[slug] ?? [0, 0];
      acc[slug] = [ac + c, an + n];
    }),
  );
  const weakest = Object.entries(acc)
    .filter(([, [, n]]) => n >= 2)
    .map(([slug, [c, n]]) => ({ slug, pct: c / n, n }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 5);

  const doneN = Object.keys(done).filter((k) => !k.startsWith("arch:")).length;
  const archDoneN = Object.keys(done).filter((k) => k.startsWith("arch:")).length;
  const titleOf = (slug: string) => getTopic(slug)?.title ?? getArchTopic(slug)?.title ?? slug;
  const hrefOf = (slug: string) => (getTopic(slug) ? `/topics/${slug}` : `/architect/${slug}`);

  // accuracy per difficulty across every saved run
  const lvl: Record<string, [number, number]> = {};
  runs.forEach((r) =>
    Object.entries(r.perLevel ?? {}).forEach(([l, [c, n]]) => {
      const [lc, ln] = lvl[l] ?? [0, 0];
      lvl[l] = [lc + c, ln + n];
    }),
  );

  return (
    <div className="space-y-12">
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ["Developer topics", `${doneN}/${TOPICS.length}`],
          ["Architect topics", `${archDoneN}/${ARCH_TOPICS.length}`],
          ["Quizzes taken", String(runs.length)],
          ["Best score", runs.length ? `${Math.round(Math.max(...runs.map((r) => r.score / r.total)) * 100)}%` : "–"],
        ].map(([k, v]) => (
          <div key={k} className="card p-6">
            <p className="label">{k}</p>
            <p className="mt-2 text-3xl font-medium tabular-nums">{v}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="label !text-accent mb-4">By layer</h2>
        <div className="space-y-3">
          {LAYERS.map((l) => {
            const n = l.slugs.filter((s) => done[s]).length;
            return (
              <div key={l.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[200px_1fr_60px] gap-3 items-center">
                <span className="text-sm">{l.name}</span>
                <div className="hidden sm:block h-3 rounded-sm dots overflow-hidden">
                  <div className="h-full bg-accent transition-[width] duration-700" style={{ width: `${(n / l.slugs.length) * 100}%` }} />
                </div>
                <span className="font-mono text-sm text-right tabular-nums">
                  {n}/{l.slugs.length}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {Object.keys(lvl).length > 0 && (
        <section>
          <h2 className="label !text-accent mb-4">Accuracy by difficulty (all quizzes)</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {LEVELS.filter((l) => lvl[l]).map((l) => {
              const [c, n] = lvl[l];
              return (
                <div key={l} className="card p-5">
                  <div className="flex justify-between items-center">
                    <LevelChip level={l} />
                    <span className="font-mono text-sm">
                      {c}/{n}
                    </span>
                  </div>
                  <p className={`mt-3 text-3xl font-medium tabular-nums ${c / n >= 0.72 ? "text-ok" : "text-bad"}`}>{Math.round((c / n) * 100)}%</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {weakest.length > 0 && (
        <section>
          <h2 className="label !text-accent mb-4">Weakest topics (from your quizzes)</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {weakest.map((w) => (
              <li key={w.slug}>
                <Link href={hrefOf(w.slug)} className="card p-4 flex justify-between gap-4">
                  <span>{titleOf(w.slug)}</span>
                  <span className={`font-mono tabular-nums ${w.pct >= 0.72 ? "text-ok" : "text-bad"}`}>
                    {Math.round(w.pct * 100)}% <span className="text-muted">of {w.n}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="label !text-accent mb-4">Quiz history</h2>
        {runs.length === 0 ? (
          <p className="text-muted">
            No quizzes yet.{" "}
            <Link href="/quiz" className="prose-link">
              Take one →
            </Link>
          </p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-line">
                  {["When", "Course", "Mode", "Score", "Result"].map((h) => (
                    <th key={h} className="label font-normal p-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => {
                  const pct = r.score / r.total;
                  return (
                    <tr key={r.at} className="border-b border-line last:border-0">
                      <td className="p-3 whitespace-nowrap">{new Date(r.at).toLocaleString()}</td>
                      <td className="p-3 capitalize">{r.course ?? "developer"}</td>
                      <td className="p-3 capitalize">{r.mode}</td>
                      <td className="p-3 tabular-nums">
                        {r.score}/{r.total}
                      </td>
                      <td className={`p-3 font-mono ${pct >= 0.72 ? "text-ok" : "text-bad"}`}>{Math.round(pct * 100)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card p-6 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
        <div>
          <p className="font-medium">Reset</p>
          <p className="text-sm text-muted">Everything here lives only in this browser&apos;s localStorage.</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button type="button" className="btn btn-ghost" onClick={() => setRuns(null)} disabled={!runs.length}>
            Clear quiz history
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setDone(null)} disabled={!doneN}>
            Clear done topics
          </button>
          <button type="button" className="btn btn-ghost !text-bad" onClick={clearAllLocal}>
            Clear everything
          </button>
        </div>
      </section>
    </div>
  );
}
