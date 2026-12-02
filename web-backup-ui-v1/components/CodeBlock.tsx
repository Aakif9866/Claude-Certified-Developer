"use client";

import { useState } from "react";

export default function CodeBlock({ src, lang, caption }: { src: string; lang: string; caption?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="label">{caption ?? lang}</span>
        <button
          type="button"
          className="label hover:text-accent transition-colors min-h-8 px-2"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(src);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {}
          }}
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13.5px] leading-relaxed">
        <code data-lang={lang}>{src}</code>
      </pre>
    </figure>
  );
}
