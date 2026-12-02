"use client";

import { useEffect, useId, useRef } from "react";

// Renders a Mermaid diagram with colours read from the current theme tokens,
// and re-renders when the theme changes. Mermaid is loaded only on pages that need it.
export default function Mermaid({ code, caption }: { code: string; caption: string }) {
  const box = useRef<HTMLDivElement>(null);
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    let alive = true;
    let n = 0;
    const draw = async () => {
      const { default: mermaid } = await import("mermaid");
      const css = getComputedStyle(document.documentElement);
      const v = (name: string) => css.getPropertyValue(name).trim();
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
        themeVariables: {
          background: v("--bg"),
          primaryColor: v("--surface-2"),
          primaryTextColor: v("--text"),
          primaryBorderColor: v("--accent"),
          lineColor: v("--muted"),
          secondaryColor: v("--surface"),
          tertiaryColor: v("--surface"),
          clusterBkg: v("--surface"),
          clusterBorder: v("--border"),
          edgeLabelBackground: v("--bg"),
          actorBkg: v("--surface-2"),
          actorBorder: v("--accent"),
          actorTextColor: v("--text"),
          signalColor: v("--muted"),
          signalTextColor: v("--text"),
          noteBkgColor: v("--surface"),
          noteTextColor: v("--text"),
          fontSize: "14px",
        },
      });
      try {
        const { svg } = await mermaid.render(`${id}-${n++}`, code);
        if (alive && box.current) box.current.innerHTML = svg;
      } catch {
        if (alive && box.current) box.current.textContent = code; // show the source rather than nothing
      }
    };
    // Mermaid is ~1 MB: only download and draw it when the diagram is about to scroll into view.
    const mo = new MutationObserver(draw);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        draw();
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        mq.addEventListener("change", draw);
      },
      { rootMargin: "400px 0px" },
    );
    if (box.current) io.observe(box.current);
    return () => {
      alive = false;
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", draw);
    };
  }, [code, id]);

  return (
    <figure className="card p-4 sm:p-6 overflow-x-auto">
      <div ref={box} className="mermaid-box flex justify-center min-h-24 text-sm text-muted whitespace-pre-wrap" role="img" aria-label={caption}>
        Drawing diagram…
      </div>
      <figcaption className="label mt-4">{caption}</figcaption>
    </figure>
  );
}
