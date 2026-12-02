import type { Metadata } from "next";
import ProgressView from "@/components/ProgressView";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-14">
      <header className="pb-10 mb-10 border-b border-line">
        <p className="label">Saved in this browser only</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">Progress</h1>
      </header>
      <ProgressView />
    </div>
  );
}
