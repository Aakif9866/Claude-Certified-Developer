"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type Vibe = "spectrum" | "colorful" | "midnight" | "minimal" | "classic" | "original" | "warm";

export const VIBES: { id: Vibe; name: string; note: string; swatch: string }[] = [
  { id: "spectrum", name: "Spectrum", note: "Default. Pitch black, one colour per area", swatch: "linear-gradient(135deg,#6366f1,#a855f7,#ec4899)" },
  { id: "colorful", name: "Colorful Life", note: "Cards tinted with their area colour, stronger glow", swatch: "linear-gradient(135deg,#fb923c,#f472b6,#c084fc,#22d3ee)" },
  { id: "midnight", name: "Midnight", note: "The blackest. Borders only, always dark", swatch: "linear-gradient(135deg,#000,#262626)" },
  { id: "minimal", name: "Minimal", note: "Greyscale. Colour only for right and wrong", swatch: "linear-gradient(135deg,#e5e7eb,#64748b)" },
  { id: "classic", name: "Klyro Classic", note: "One teal accent, gradient only on the main button", swatch: "linear-gradient(135deg,#0f766e,#2dd4bf)" },
  { id: "original", name: "Original", note: "The first look: warm cream and charcoal, one terracotta accent", swatch: "linear-gradient(135deg,#faf9f5 0 50%,#d97757 50%)" },
  { id: "warm", name: "Original Colorful", note: "The second look: terracotta base with a warm hue per area", swatch: "linear-gradient(135deg,#d97757,#e2aa4f,#c592d8)" },
];

// <html data-vibe> is the source of truth; Spectrum means "no attribute".
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-vibe"] });
  return () => mo.disconnect();
}
const read = (): Vibe => (document.documentElement.getAttribute("data-vibe") as Vibe | null) ?? "spectrum";

export function useVibe() {
  return useSyncExternalStore(subscribe, read, () => "spectrum" as const);
}

function setVibe(v: Vibe) {
  const root = document.documentElement;
  if (v === "spectrum") root.removeAttribute("data-vibe");
  else root.setAttribute("data-vibe", v);
  try {
    if (v === "spectrum") localStorage.removeItem("ccdv:vibe");
    else localStorage.setItem("ccdv:vibe", v);
  } catch {}
}

export default function VibePicker() {
  const vibe = useVibe();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = VIBES.find((v) => v.id === vibe) ?? VIBES[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        className="btn btn-ghost !px-3 text-sm"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Theme: ${current.name}. Change theme`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="w-4 h-4 rounded-full border border-line" style={{ background: current.swatch }} aria-hidden="true" />
        <span className="hidden lg:inline">{current.name}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose a theme"
          className="absolute right-0 mt-2 w-72 z-50 border border-line bg-surface-2 p-2 shadow-2xl pop"
          style={{ borderRadius: "1.1rem 0.25rem 1.1rem 0.25rem" }}
        >
          {VIBES.map((v) => (
            <button
              key={v.id}
              type="button"
              role="menuitemradio"
              aria-checked={vibe === v.id}
              onClick={() => {
                setVibe(v.id);
                setOpen(false);
              }}
              className={`w-full text-left flex gap-3 items-start rounded-lg px-3 py-2.5 min-h-11 transition-colors duration-150 ${
                vibe === v.id ? "bg-accent-soft" : "hover:bg-surface"
              }`}
            >
              <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full border border-line" style={{ background: v.swatch }} aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold text-heading">
                  {v.name} {vibe === v.id && <span className="text-accent">✓</span>}
                </span>
                <span className="block text-xs text-muted leading-snug">{v.note}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
