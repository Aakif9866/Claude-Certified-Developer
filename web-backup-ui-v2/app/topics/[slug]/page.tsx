import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TopicSkeleton from "@/components/TopicSkeleton";
import TopicView from "@/components/TopicView";
import { getTopic, hueOf, layerOf, TOPICS } from "@/content";
import { QUESTIONS } from "@/content/quiz";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const t = getTopic((await params).slug);
  return { title: t?.title ?? "Topic", description: t?.oneLine };
}

// Reading params suspends, so it sits inside <Suspense> (Next 16 instant navigation).
// Every slug is still prerendered by generateStaticParams, so real visits get full HTML.
export default function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  return (
    <Suspense fallback={<TopicSkeleton />}>
      <TopicBody params={params} />
    </Suspense>
  );
}

async function TopicBody({ params }: { params: PageProps<"/topics/[slug]">["params"] }) {
  const { slug } = await params;
  const t = getTopic(slug);
  if (!t) notFound();
  const idx = TOPICS.findIndex((x) => x.slug === slug);
  return (
    <TopicView
      t={t}
      hue={hueOf(slug)}
      basePath="/topics"
      prev={TOPICS[idx - 1]}
      next={TOPICS[idx + 1]}
      layerName={layerOf(slug).name}
      qCount={QUESTIONS.filter((q) => q.topic === slug).length}
      quizHref={`/quiz?topic=${slug}`}
    />
  );
}
