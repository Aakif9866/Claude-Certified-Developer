import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TopicSkeleton from "@/components/TopicSkeleton";
import TopicView from "@/components/TopicView";
import { hueVar } from "@/content";
import { ARCH_TOPICS, archLayerOf, getArchTopic } from "@/content/architect";
import { ARCH_QUESTIONS } from "@/content/quiz";

export function generateStaticParams() {
  return ARCH_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/architect/[slug]">): Promise<Metadata> {
  const t = getArchTopic((await params).slug);
  return { title: t ? `${t.title} (Architect)` : "Architect topic", description: t?.oneLine };
}

export default function ArchitectTopicPage({ params }: PageProps<"/architect/[slug]">) {
  return (
    <Suspense fallback={<TopicSkeleton />}>
      <Body params={params} />
    </Suspense>
  );
}

async function Body({ params }: { params: PageProps<"/architect/[slug]">["params"] }) {
  const { slug } = await params;
  const t = getArchTopic(slug);
  if (!t) notFound();
  const idx = ARCH_TOPICS.findIndex((x) => x.slug === slug);
  const layer = archLayerOf(slug);
  return (
    <TopicView
      t={t}
      hue={hueVar(layer.hue)}
      basePath="/architect"
      prev={ARCH_TOPICS[idx - 1]}
      next={ARCH_TOPICS[idx + 1]}
      layerName={`Architect · ${layer.name}`}
      qCount={ARCH_QUESTIONS.filter((q) => q.topic === slug).length}
      quizHref={`/quiz?course=architect&topic=${slug}`}
    />
  );
}
