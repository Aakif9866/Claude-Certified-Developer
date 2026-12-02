import type { Metadata } from "next";
import Link from "next/link";
import PixelIcon from "@/components/PixelIcon";
import { DoneCount, DoneTick } from "@/components/ProgressBits";
import { LAYERS, TOPICS, getTopic, hueVar } from "@/content";

export const metadata: Metadata = { title: "Topics" };

export default function TopicsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-14">
      <header className="grid lg:grid-cols-[1fr_320px] gap-8 items-end pb-10 border-b border-line">
        <div>
          <p className="label">0 → hero</p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight">All 24 topics, in learning order</h1>
          <p className="mt-3 text-muted max-w-2xl">The numbers are the course chapters. The order is the one that makes sense: each layer uses what the one before it taught.</p>
        </div>
        <DoneCount total={TOPICS.length} />
      </header>

      {LAYERS.map((l, li) => (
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
              const t = getTopic(s)!;
              return (
                <Link key={s} href={`/topics/${s}`} className="card p-5 flex flex-col gap-4 border-t-2 hue-border" data-reveal>
                  <div className="flex items-start justify-between">
                    <PixelIcon seed={s} className="w-11 h-11" />
                    <DoneTick slug={s} />
                  </div>
                  <div>
                    <span className="chip">
                      Ch {String(t.n).padStart(2, "0")} · {t.domain.split(" · ")[0]}
                    </span>
                    <h3 className="mt-3 text-lg font-medium leading-snug">{t.title}</h3>
                    <p className="mt-2 text-sm text-muted line-clamp-3">{t.oneLine}</p>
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
