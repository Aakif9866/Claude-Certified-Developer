"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useDone, useLastTopic } from "@/lib/store";

export function MarkDone({ slug }: { slug: string }) {
  const [done, setDone] = useDone();
  const isDone = Boolean(done[slug]);
  return (
    <button
      type="button"
      aria-pressed={isDone}
      onClick={() => {
        const next = { ...done };
        if (isDone) delete next[slug];
        else next[slug] = Date.now();
        setDone(next);
      }}
      className={`btn w-full justify-center ${isDone ? "btn-ghost !border-ok !text-ok pop" : "btn-primary"}`}
    >
      {isDone ? "✓ Done. Click to undo" : "Mark as done"}
    </button>
  );
}

export function DoneTick({ slug }: { slug: string }) {
  const [done] = useDone();
  if (!done[slug]) return null;
  return (
    <span className="label !text-ok pop" aria-label="Done">
      ✓ Done
    </span>
  );
}

export function DoneCount({ total }: { total: number }) {
  const [done] = useDone();
  const n = Object.keys(done).filter((k) => !k.startsWith("arch:")).length; // Developer topics only
  return (
    <div>
      <div className="flex justify-between label mb-2">
        <span>Your progress</span>
        <span>
          {n}/{total} topics
        </span>
      </div>
      <div className="h-2 rounded-full dots overflow-hidden">
        <div className="h-full bg-accent rounded-full transition-[width] duration-700 ease-out" style={{ width: `${(n / total) * 100}%` }} />
      </div>
    </div>
  );
}

// Remembers the last topic opened, for "continue where you left off".
export function RecordVisit({ slug }: { slug: string }) {
  const [, setLast] = useLastTopic();
  useEffect(() => setLast(slug), [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function ContinueLink({ order }: { order: { slug: string; title: string }[] }) {
  const [done] = useDone();
  const [last] = useLastTopic();
  const next = order.find((t) => !done[t.slug]);
  const lastTopic = order.find((t) => t.slug === last);
  const target = lastTopic && !done[lastTopic.slug] ? lastTopic : next;
  if (!target) {
    return (
      <Link href="/quiz" className="btn btn-primary">
        All topics done. Take the mock exam →
      </Link>
    );
  }
  return (
    <Link href={`/topics/${target.slug}`} className="btn btn-primary">
      {Object.keys(done).length || last ? "Continue" : "Start"}: {target.title} →
    </Link>
  );
}
