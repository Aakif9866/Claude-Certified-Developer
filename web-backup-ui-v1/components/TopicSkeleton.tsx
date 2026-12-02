// Shown for a moment during client navigation, before the topic's prerendered content arrives.
export default function TopicSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 animate-pulse" aria-busy="true" aria-label="Loading topic">
      <div className="max-w-3xl lg:ml-[calc(280px+3rem)] space-y-5">
        <div className="w-20 h-20 rounded bg-surface-2" />
        <div className="h-12 w-3/4 rounded bg-surface-2" />
        <div className="h-6 w-full rounded bg-surface-2" />
        <div className="h-6 w-2/3 rounded bg-surface-2" />
      </div>
    </div>
  );
}
