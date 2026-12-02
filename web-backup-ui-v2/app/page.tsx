import Link from "next/link";
import Mermaid from "@/components/Mermaid";
import PixelIcon from "@/components/PixelIcon";
import { ContinueLink, DoneCount } from "@/components/ProgressBits";
import { DOMAINS, LAYERS, PRINCIPLES, TOPICS, getTopic, hueVar } from "@/content";
import { QUESTIONS } from "@/content/quiz";

const BIG_PICTURE = `flowchart LR
  U["User"] --> F["Frontend<br/>(no key)"]
  F --> B["Your backend<br/>holds the key"]
  B --> P["Prompt + context<br/>cache the stable part"]
  P --> C["Claude API"]
  C -->|tool_use| T["Your tools / MCP servers"]
  T -->|tool_result| C
  C --> V["Validate output"] --> F
  G["Guardrails: hooks · permissions · evals · logs"] -.-> B`;

export default function Home() {
  const order = TOPICS.map((t) => ({ slug: t.slug, title: t.title }));
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="relative isolate pt-16 sm:pt-24 pb-16 grid lg:grid-cols-[1fr_320px] gap-12 items-end border-b border-line">
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div>
          <p className="label">Claude Certified Developer · Foundations</p>
          <h1 className="mt-5 text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]">
            From zero to exam-ready,
            <br />
            <span className="grad-text">one decision at a time.</span>
          </h1>
          <p className="mt-6 text-lg text-muted max-w-2xl">
            24 topics in the order they build on each other. Each one starts with the architecture decision behind it, then a plain-language version, a real example and a short snippet. Then you check yourself with {QUESTIONS.length} scenario questions.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ContinueLink order={order} />
            <Link href="/quiz" className="btn btn-ghost">
              Take a quiz
            </Link>
          </div>
        </div>
        <div className="card p-6 space-y-5 backdrop-blur-sm bg-surface/80">
          <DoneCount total={TOPICS.length} />
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Questions", "53"],
              ["Time", "120 min"],
              ["Pass", "720/1000"],
              ["Cost", "$125"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="text-xl font-medium mt-1">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Big picture */}
      <section className="py-16 grid lg:grid-cols-[320px_1fr] gap-10" data-reveal>
        <div>
          <p className="label !text-accent">00 · The big picture</p>
          <h2 className="mt-3 text-2xl font-medium">How every piece fits</h2>
          <p className="mt-3 text-muted">
            Every topic in this course is one box in this picture. Think like an architect: know what each box is responsible for before you worry about the code inside it.
          </p>
        </div>
        <Mermaid code={BIG_PICTURE} caption="A Claude application, end to end" />
      </section>

      {/* Principles */}
      <section className="py-16 border-t border-line">
        <p className="label !text-accent">Five rules behind most answers</p>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className="card p-5 border-t-2 hue-border" data-reveal style={{ "--hue": hueVar(["terra", "rose", "amber", "teal", "indigo"][i]) } as React.CSSProperties}>
              <p className="font-mono hue-text text-sm">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 font-medium leading-snug">{p.title}</h3>
              <p className="mt-2 text-sm text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Path */}
      <section className="py-16 border-t border-line">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="label !text-accent">The path</p>
            <h2 className="mt-3 text-2xl font-medium">Nine layers, bottom to top</h2>
          </div>
          <Link href="/topics" className="prose-link label">
            All topics →
          </Link>
        </div>
        <ol className="mt-8 space-y-3">
          {LAYERS.map((l, i) => (
            <li key={l.id} className="card p-5 grid sm:grid-cols-[48px_220px_1fr] gap-3 sm:gap-6 items-start border-l-4 hue-border" data-reveal style={{ "--hue": hueVar(l.hue) } as React.CSSProperties}>
              <span className="font-mono hue-text">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-medium">{l.name}</h3>
                <p className="text-sm text-muted mt-1">{l.why}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {l.slugs.map((s) => {
                  const t = getTopic(s)!;
                  return (
                    <Link key={s} href={`/topics/${s}`} className="inline-flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-sm transition-colors hover:hue-text hover:hue-border hover:hue-soft">
                      <PixelIcon seed={s} className="w-4 h-4" />
                      {t.title}
                    </Link>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Next course */}
      <section className="py-16 border-t border-line" data-reveal>
        <Link href="/architect" className="card relative isolate overflow-hidden p-8 sm:p-10 grid sm:grid-cols-[1fr_auto] gap-6 items-center" style={{ "--hue": hueVar("plum") } as React.CSSProperties}>
          <div className="aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="label hue-text">Next step</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-medium">Claude Certified Architect</h2>
            <p className="mt-2 text-muted max-w-xl">13 topics that build on this course, each linked back to what you already know, plus 115 more scenario questions and a 60-question mock exam.</p>
          </div>
          <span className="btn btn-primary">Open Architect →</span>
        </Link>
      </section>

      {/* Domains */}
      <section className="py-16 border-t border-line" data-reveal>
        <p className="label !text-accent">Where the marks are</p>
        <h2 className="mt-3 text-2xl font-medium">Study by weight</h2>
        <div className="mt-8 space-y-3">
          {DOMAINS.map((d, i) => (
            <div key={d.id} className="grid grid-cols-[44px_1fr] sm:grid-cols-[44px_280px_1fr_56px] gap-3 items-center">
              <span className="font-mono text-sm text-muted">{d.id}</span>
              <span className="text-sm">{d.name}</span>
              <div className="col-span-2 sm:col-span-1 h-3 rounded-sm dots overflow-hidden">
                <div className="h-full hue-bar bar-grow rounded-sm" style={{ width: `${(d.weight / 33.1) * 100}%`, animationDelay: `${i * 80}ms`, "--hue": hueVar(d.hue) } as React.CSSProperties} />
              </div>
              <span className="hidden sm:block font-mono text-sm text-right tabular-nums">{d.weight}%</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
