"use client";

import { useEffect, useState } from "react";
import { MarkDone } from "./ProgressBits";

type Section = { id: string; label: string };

// Left "TREE" column from the reference design: section links, a dotted reading-progress bar, read time.
export default function TreeSidebar({ title, sections, minutes, slug }: { title: string; sections: Section[]; minutes: number; slug: string }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [pct, setPct] = useState(0);

  // One scroll handler drives both the active section and the reading progress.
  // (Deps are the joined ids, so a new-but-equal sections array doesn't re-subscribe.)
  const ids = sections.map((s) => s.id).join("|");
  useEffect(() => {
    const idList = ids.split("|");
    let raf = 0;
    const update = () => {
      raf = 0;
      // active = the last section whose top has passed ~1/4 down the viewport
      const line = window.innerHeight * 0.25;
      let current = idList[0];
      for (const id of idList) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // at the very bottom, the last section wins
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = idList[idList.length - 1];
      setActive(current);

      const a = document.getElementById("article");
      if (a) {
        const r = a.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        setPct(Math.min(100, Math.max(0, Math.round(((-r.top + 96) / Math.max(1, total)) * 100))));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  const list = (
    <ul className="space-y-0.5">
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={() => setActive(s.id)}
            aria-current={active === s.id ? "true" : undefined}
            className={`relative block rounded-lg px-3 py-1.5 text-[14px] transition-colors duration-150 ${
              active === s.id ? "hue-soft text-heading font-medium" : "text-muted hover:text-heading"
            }`}
          >
            {active === s.id && <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full rainbow-rule" aria-hidden="true" />}
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start space-y-6">
      <p className="text-lg leading-snug font-semibold text-heading hidden lg:block px-3">{title}</p>

      <details className="lg:hidden card px-4 py-3">
        <summary className="label cursor-pointer min-h-8 flex items-center">On this page · {sections.length} sections</summary>
        <div className="mt-3">{list}</div>
      </details>

      <div className="hidden lg:block">
        <p className="label mb-2 px-3">On this page</p>
        {list}
      </div>

      <div className="hidden lg:block px-3">
        <div className="flex items-center gap-3">
          <div className="relative h-2 flex-1 dots rounded-full overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Reading progress">
            <div className="absolute inset-y-0 left-0 rainbow-rule rounded-full transition-[width] duration-150" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-mono text-xs text-muted tabular-nums w-9">{String(pct).padStart(2, "0")}%</span>
        </div>
        <p className="label mt-2">{minutes} min read</p>
      </div>

      <MarkDone slug={slug} />
    </aside>
  );
}
