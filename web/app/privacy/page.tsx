import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

const STORED = [
  ["ccdv:done", "localStorage", "Which topics you marked as done, with the time."],
  ["ccdv:quiz", "localStorage", "Your last 50 quiz runs: mode, score, which question IDs you missed."],
  ["ccdv:last", "localStorage", "The last topic you opened, for 'Continue'."],
  ["ccdv:theme", "localStorage", "Light or dark, if you picked one."],
  ["ccdv:vibe", "localStorage", "Your colour theme (Colorful Life, Midnight, Minimal, Klyro Classic, Original or Original Colorful), if not the default."],
  ["ccdv:key", "sessionStorage", "Your API key, if you add one. Erased when the tab closes."],
  ["ccdv:spend", "sessionStorage", "Estimated Playground spend for this tab."],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-14">
      <header className="pb-10 mb-10 border-b border-line">
        <p className="label">Last updated 2 December 2026</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Privacy</h1>
        <p className="mt-3 text-muted">
          This is a personal study site. It has no accounts, no analytics, no cookies, no ads and no database. Here&apos;s exactly what happens with your data.
        </p>
      </header>

      <div className="space-y-12">
        <section data-reveal>
          <h2 className="label !text-accent mb-4">What is saved, and where</h2>
          <p className="mb-4">Everything is saved in your browser, on this device. Nothing is sent to a server except Playground calls (below).</p>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-line">
                  {["Key", "Where", "What"].map((h) => (
                    <th key={h} className="label font-normal p-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STORED.map(([k, w, d]) => (
                  <tr key={k} className="border-b border-line last:border-0 align-top">
                    <td className="p-3 font-mono whitespace-nowrap">{k}</td>
                    <td className="p-3 whitespace-nowrap">{w}</td>
                    <td className="p-3 text-muted">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted">Clear it any time from the Progress page, or with your browser&apos;s &quot;clear site data&quot;.</p>
        </section>

        <section data-reveal>
          <h2 className="label !text-accent mb-4">Your API key</h2>
          <ul className="space-y-3">
            {[
              "You only need a key for the Playground. Every other page works without one.",
              "The key is kept in sessionStorage for this tab only. It is never written to localStorage, a cookie, a file or a log.",
              "When you run a simulation, the browser sends the key in a request header to this app's own route (/api/claude), which runs on this site's own server (on your computer when you run it locally). That route forwards it to api.anthropic.com for that one request and then forgets it.",
              "The route refuses requests from other websites, forces the Haiku 5.5 model, caps output at 300 tokens, blocks paid server tools such as web search, and allows at most 20 calls a minute.",
              "A Content-Security-Policy (connect-src 'self') stops this page from sending data to any other address, so even a misbehaving script couldn't send your key elsewhere.",
              "When the site is hosted (on Vercel), Vercel runs that route and keeps its standard request logs (page, status, time). The route itself never logs or stores your key.",
              "Best practice: create a separate key for this site in the Anthropic Console with a low spend limit, and delete it when you're done studying.",
            ].map((t, i) => (
              <li key={i} className="pl-4 border-l-2 border-line">
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section data-reveal>
          <h2 className="label !text-accent mb-4">What Anthropic receives</h2>
          <p>
            Only when you run a Playground simulation: the prompt text shown in that simulation and your key, sent to Anthropic&apos;s API, which handles it under{" "}
            <a className="prose-link" href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener noreferrer">
              Anthropic&apos;s own privacy policy ↗
            </a>
            . Don&apos;t paste personal or confidential data into the simulations.
          </p>
        </section>

        <section data-reveal>
          <h2 className="label !text-accent mb-4">Fonts and external links</h2>
          <p>
            Fonts are downloaded once when the site is built and then served from this app, so opening a page doesn&apos;t contact Google. Source links open the official docs in a new tab, with no referrer sent.
          </p>
        </section>

        <section data-reveal>
          <h2 className="label !text-accent mb-4">Not affiliated</h2>
          <p>
            This is an independent set of study notes. It is not made, endorsed or reviewed by Anthropic. &quot;Claude&quot; is a trademark of Anthropic. Exam details can change, so check the official exam guide before you book.
          </p>
        </section>
      </div>
    </div>
  );
}
