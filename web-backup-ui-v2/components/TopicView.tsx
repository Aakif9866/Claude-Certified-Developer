import Link from "next/link";
import CodeBlock from "@/components/CodeBlock";
import Mermaid from "@/components/Mermaid";
import PixelIcon from "@/components/PixelIcon";
import { RecordVisit } from "@/components/ProgressBits";
import TreeSidebar from "@/components/TreeSidebar";
import { minutesToRead } from "@/content";
import type { Topic } from "@/content/types";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Section({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <section id={id} data-reveal>
      <h2 className="label hue-text mb-4">{label}</h2>
      {children}
    </section>
  );
}

type Props = {
  t: Topic;
  hue: string; // CSS colour for this topic's layer
  basePath: string; // "/topics" or "/architect"
  prev?: Topic;
  next?: Topic;
  layerName: string;
  qCount: number;
  quizHref: string;
};

// The body of a topic page, shared by the Developer and Architect sections.
export default function TopicView({ t, hue, basePath, prev, next, layerName, qCount, quizHref }: Props) {
  const slug = t.slug;
  const isArch = basePath === "/architect";
  const doneKey = isArch ? `arch:${slug}` : slug; // keep the two courses' progress separate

  const sections = [
    { id: "architect", label: "Architect's view" },
    ...(t.learned?.length ? [{ id: "learned-before", label: "Learned before" }] : []),
    { id: "easy-points", label: "The easy version" },
    { id: "example", label: "A real example" },
    ...(t.diagram ? [{ id: "diagram", label: "Diagram" }] : []),
    ...(t.extra ?? []).map((e) => ({ id: slugify(e.heading), label: e.heading })),
    ...(t.code ? [{ id: "code", label: "Short code" }] : []),
    { id: "apps", label: "Where it's used" },
    { id: "alternatives", label: "Claude vs alternatives" },
    { id: "traps", label: "Exam traps" },
    ...(qCount ? [{ id: "practice", label: "Practice" }] : []),
    { id: "sources", label: "Sources" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6" style={{ "--hue": hue } as React.CSSProperties}>
      {!isArch && <RecordVisit slug={slug} />}

      {/* Header, modelled on the reference: icon, title, subtitle, mono meta row */}
      <header className="relative pt-12 sm:pt-16 pb-10">
        <div className="max-w-3xl lg:ml-[calc(280px+3rem)]">
          <PixelIcon seed={doneKey} className="w-16 h-16 sm:w-20 sm:h-20" />
          <h1 className="mt-6 text-3xl sm:text-5xl font-medium tracking-tight leading-[1.1]">{t.title}</h1>
          <p className="mt-4 text-lg sm:text-xl text-muted leading-relaxed">{t.oneLine}</p>
          <dl className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {[
              ["Chapter", String(t.n).padStart(2, "0")],
              ["Domain", t.domain],
              ["Layer", layerName],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mt-1 flex gap-2">
                  <span className="text-muted select-none">└</span>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>
      <div className="rainbow-rule" aria-hidden="true" />

      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-10 lg:gap-12 pt-10">
        <TreeSidebar title={t.title} sections={sections} minutes={minutesToRead(t)} slug={doneKey} />

        <article id="article" className="max-w-3xl space-y-14 min-w-0">
          <Section id="architect" label="Architect's view">
            <div className="card p-6 border-l-4 hue-border space-y-4">
              <p>
                <span className="label block mb-1">The decision</span>
                <span className="text-lg">{t.architect.decision}</span>
              </p>
              <p>
                <span className="label block mb-1">The trade-off</span>
                {t.architect.tradeoff}
              </p>
              <p className="hue-soft rounded-md p-4">
                <span className="label hue-text block mb-1">Rule of thumb</span>
                {t.architect.rule}
              </p>
            </div>
          </Section>

          {t.learned?.length ? (
            <Section id="learned-before" label="Learned before">
              <p className="text-muted mb-4">We covered these in the Developer course. Quick refresher:</p>
              <ul className="space-y-3">
                {t.learned.map((l) => (
                  <li key={l.slug} className="card p-4">
                    <Link href={`/topics/${l.slug}`} className="prose-link font-medium">
                      {l.title} →
                    </Link>
                    <p className="mt-1 text-[15px] text-muted">{l.note}</p>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          <Section id="easy-points" label="The easy version">
            <ul className="space-y-3">
              {t.points.map((p, i) => (
                <li key={i} className="flex gap-3" data-reveal>
                  <span className="font-mono hue-text text-sm pt-1 select-none">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="example" label="A real example">
            <div className="card p-6">
              <h3 className="font-medium text-lg mb-2">{t.example.title}</h3>
              <p className="text-muted">{t.example.story}</p>
            </div>
          </Section>

          {t.diagram && (
            <Section id="diagram" label="Diagram">
              <Mermaid code={t.diagram.code} caption={t.diagram.caption} />
            </Section>
          )}

          {(t.extra ?? []).map((e) => (
            <Section key={e.heading} id={slugify(e.heading)} label={e.heading}>
              <ul className="space-y-3 list-none">
                {e.body.map((b, i) => (
                  <li key={i} className="pl-4 border-l-2 border-line">
                    {b}
                  </li>
                ))}
              </ul>
            </Section>
          ))}

          {t.code && (
            <Section id="code" label="Short code">
              <CodeBlock src={t.code.src} lang={t.code.lang} caption={t.code.caption} />
              <p className="label mt-3">Read it for the shape, not the syntax. The exam tests the decision.</p>
            </Section>
          )}

          <Section id="apps" label="Where it's used">
            <ul className="grid sm:grid-cols-2 gap-3">
              {t.apps.map((a, i) => (
                <li key={i} className="card p-4 text-[15px]">
                  {a}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="alternatives" label="Claude vs alternatives">
            <div className="space-y-3">
              {t.alternatives.map((a) => (
                <div key={a.name} className="card p-4 sm:flex gap-6">
                  <p className="font-mono text-sm hue-text shrink-0 sm:w-36">{a.name}</p>
                  <p className="text-[15px] text-muted mt-1 sm:mt-0">{a.note}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="traps" label="Exam traps">
            <ul className="space-y-2">
              {t.traps.map((x, i) => (
                <li key={i} className="flex gap-3 rounded-md bg-bad-soft px-4 py-3 text-[15px]">
                  <span className="text-bad font-mono select-none" aria-hidden="true">
                    ✕
                  </span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </Section>

          {qCount > 0 && (
            <Section id="practice" label="Practice">
              <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p>
                  <span className="text-2xl font-medium">{qCount}</span> <span className="text-muted">scenario questions for this topic</span>
                </p>
                <Link href={quizHref} className="btn btn-primary">
                  Quiz me on this →
                </Link>
              </div>
            </Section>
          )}

          <Section id="sources" label="Sources">
            <ul className="space-y-2">
              {t.sources.map((s) => (
                <li key={s.url} className="flex gap-2">
                  <span className="text-muted select-none">└</span>
                  <a className="prose-link" href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>

          <nav className="grid sm:grid-cols-2 gap-4 pt-6 border-t border-line" aria-label="Topic navigation">
            {prev ? (
              <Link href={`${basePath}/${prev.slug}`} className="card p-4 group">
                <span className="label">← Previous</span>
                <span className="block mt-1 group-hover:text-accent transition-colors">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`${basePath}/${next.slug}`} className="card p-4 text-right group">
                <span className="label">Next →</span>
                <span className="block mt-1 group-hover:text-accent transition-colors">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
