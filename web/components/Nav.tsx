"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import Logo from "./Logo";
import VibePicker, { useVibe } from "./VibePicker";

const LINKS = [
  { key: "H", label: "Home", href: "/" },
  { key: "T", label: "Topics", href: "/topics" },
  { key: "A", label: "Architect", href: "/architect" },
  { key: "Q", label: "Quiz", href: "/quiz" },
  { key: "P", label: "Playground", href: "/playground" },
  { key: "G", label: "Progress", href: "/progress" },
];

// ── theme: the <html data-theme> attribute is the source of truth ─────────
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", cb);
  };
}
function currentTheme(): "light" | "dark" {
  const set = document.documentElement.getAttribute("data-theme");
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => "light" as const);
  const midnight = useVibe() === "midnight"; // Midnight is dark-only, so the toggle has nothing to do
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("ccdv:theme", next);
        } catch {}
      }}
      className="btn btn-ghost !px-3 text-sm"
      disabled={midnight}
      aria-label={midnight ? "Midnight theme is always dark" : `Switch to ${next} mode`}
      title={midnight ? "Midnight theme is always dark" : `Switch to ${next} mode`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="transition-transform duration-500" style={{ transform: theme === "dark" ? "rotate(180deg)" : "none" }}>
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
      </svg>
      <span className="hidden sm:inline">{theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Single-key shortcuts like the screenshot's [H] HOME. Ignored while typing or with modifiers.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true]")) return;
      const hit = LINKS.find((l) => l.key === e.key.toUpperCase());
      if (hit) router.push(hit.href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group" aria-label="Home" onClick={() => setOpen(false)}>
          <Logo className="w-9 h-9 transition-transform duration-300 group-hover:-rotate-6" />
          <span className="hidden sm:inline font-bold text-heading tracking-tight">CCDV <span className="grad-text">Zero→Hero</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              title={`Shortcut: ${l.key}`}
              className={`relative text-[15px] font-medium px-3 py-2 rounded-lg transition-colors ${
                active(l.href) ? "text-heading" : "text-muted hover:text-heading"
              }`}
            >
              {l.label}
              <span
                className={`absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full rainbow-rule origin-left transition-transform duration-300 ${
                  active(l.href) ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <VibePicker />
          <ThemeToggle />
          <button
            type="button"
            className="md:hidden btn btn-ghost !px-3"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d={open ? "M4 4l10 10M14 4L4 14" : "M2 5h14M2 9h14M2 13h14"} stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        className={`md:hidden grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 flex flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`text-base font-medium py-3.5 border-b border-line ${active(l.href) ? "text-accent" : ""}`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
