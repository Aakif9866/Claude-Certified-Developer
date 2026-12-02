import type { Metadata } from "next";
import Playground from "@/components/Playground";

export const metadata: Metadata = { title: "Playground" };

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-14">
      <header className="pb-10 mb-10 border-b border-line">
        <p className="label">Light simulations · your own key · Haiku 5.5 only</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">Playground</h1>
        <p className="mt-3 text-muted max-w-2xl">
          Five small experiments that make the API mechanics visible. Each one shows its cost before you run it, and doing all five usually costs well under a tenth of a cent.
        </p>
      </header>
      <Playground />
    </div>
  );
}
