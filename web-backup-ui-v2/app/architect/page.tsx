import type { Metadata } from "next";
import Link from "next/link";
import PixelIcon from "@/components/PixelIcon";
import { DoneTick } from "@/components/ProgressBits";
import { hueVar } from "@/content";
import { ARCH_DOMAINS, ARCH_LAYERS, ARCH_SCENARIOS, ARCH_TOPICS, getArchTopic } from "@/content/architect";
import { ARCH_QUESTIONS } from "@/content/quiz";

export const metadata: Metadata = { title: "Architect" };

export default function ArchitectPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="relative isolate pt-16 sm:pt-20 pb-14 border-b border-line">
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="label">Next step · Claude Certified Architect – Foundations (CCA-F)</p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08]">
          From building with Claude
          <br />
          <span className="grad-text">to designing with it.</span>
        </h1>
        <p className="mt-5 text-lg text-muted max-w-2xl">
          {ARCH_TOPICS.length} topics from your Architect course folder. Each one shows what you already learned in the Developer course and re-explains it in a line, so you only study what&apos;s new. Then practise with {ARCH_QUESTIONS.length} scenario questions, including a timed 60-question mock exam.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/architect/${ARCH_TOPICS[0].slug}`} className="btn btn-primary">
            Start: {ARCH_TOPICS[0].title} →
          </Link>
          <Link href="/quiz?course=architect" className="btn btn-ghost">
            Architect quiz
          </Link>
        </div>
        <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
          {[
            ["Questions", "60"],
            ["Time", "120 min"],
            ["Pass", "720/1000"],
            ["Scenarios", "4 of 6"],
          ].map(([k, v]) => (
            <div key={k} className="card p-4 bg-surface/80">
              <dt className="label">{k}</dt>
              <dd className="text-xl font-medium mt-1">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="py-14 grid lg:grid-cols-2 gap-10 border-b border-line">
        <div data-reveal>
          <p className="label hue-text" style={{ "--hue": hueVar("plum") } as React.CSSProperties}>
            Domains
          </p>
          <div className="mt-6 space-y-3">
            {ARCH_DOMAINS.map((d, i) => (
              <div key={d.id} className="grid grid-cols-[1fr_48px] gap-3 items-center" style={{ "--hue": hueVar(d.hue) } as React.CSSProperties}>
                <div>
                  <p className="text-sm">{d.name}</p>
                  <div className="mt-1.5 h-2.5 rounded-sm dots overflow-hidden">
                    <div className="h-full hue-bar bar-grow rounded-sm" style={{ width: `${(d.weight / 27) * 100}%`, animationDelay: `${i * 80}ms` }} />
                  </div>
                </div>
                <span className="font-mono text-sm text-right hue-text">{d.weight}%</span>
              </div>
            ))}
          </div>
        </div>
        <div data-reveal>
          <p className="label hue-text" style={{ "--hue": hueVar("teal") } as React.CSSProperties}>
            The 6 scenarios (4 appear on your exam)
          </p>
          <ol className="mt-6 grid sm:grid-cols-2 gap-3">
            {ARCH_SCENARIOS.map((s, i) => (
              <li key={s} className="card p-4 flex gap-3 items-start">
                <span className="font-mono text-accent">{i + 1}</span>
                <span className="text-sm">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {ARCH_LAYERS.map((l, li) => (
        <section key={l.id} className="py-10 border-b border-line last:border-0" style={{ "--hue": hueVar(l.hue) } as React.CSSProperties}>
          <div className="flex items-baseline gap-4 mb-6">
            <span className="font-mono hue-text text-lg">{String(li + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-xl font-medium">{l.name}</h2>
              <p className="text-sm text-muted">{l.why}</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {l.slugs.map((s) => {
              const t = getArchTopic(s)!;
              return (
                <Link key={s} href={`/architect/${s}`} className="card p-5 flex flex-col gap-4 border-t-2 hue-border" data-reveal>
                  <div className="flex items-start justify-between">
                    <PixelIcon seed={`arch:${s}`} className="w-11 h-11" />
                    <DoneTick slug={`arch:${s}`} />
                  </div>
                  <div>
                    <span className="chip">{t.domain}</span>
                    <h3 className="mt-3 text-lg font-medium leading-snug">{t.title}</h3>
                    <p className="mt-2 text-sm text-muted line-clamp-3">{t.oneLine}</p>
                    <p className="mt-3 label">Builds on {t.learned?.length ?? 0} Developer topics</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
