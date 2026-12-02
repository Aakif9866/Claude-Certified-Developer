import type { Metadata } from "next";
import { Suspense } from "react";
import QuizApp from "@/components/QuizApp";
import { ARCH_QUESTIONS, QUESTIONS } from "@/content/quiz";

export const metadata: Metadata = { title: "Quiz" };

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-14">
      <header className="pb-10 mb-10 border-b border-line">
        <p className="label">Scenario MCQs</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">Quiz</h1>
        <p className="mt-3 text-muted max-w-2xl">
          {QUESTIONS.length} Developer and {ARCH_QUESTIONS.length} Architect scenario questions, each tagged easy, medium or hard. Wrong answers are built from the traps people actually fall for. Everything stays in this browser.
        </p>
      </header>
      <Suspense fallback={<p className="label">Loading quiz…</p>}>
        <QuizApp />
      </Suspense>
    </div>
  );
}
