"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "portfolio:ascii-mode";

function isReduced(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "reduced") return true;
    if (saved === "on") return false;
  } catch {
    // Ignore storage read failure
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function HeroWhoami({ text }: { text: string }) {
  const [typedCount, setTypedCount] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isReduced()) return;
    const start = performance.now();
    let rafId = 0;
    let fadeTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const chars = Math.min(text.length, Math.ceil((elapsed / 320) * text.length));
      setVisible(true);
      setTypedCount(chars);
      if (elapsed < 600) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        fadeTimer = window.setTimeout(() => setVisible(false), 120);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [text]);

  return (
    <div
      aria-hidden="true"
      className="mono-micro pointer-events-none select-none transition-opacity duration-300"
      style={{
        height: "calc(2 * var(--cell-h))",
        color: "var(--text-dim)",
        opacity: visible ? 1 : 0,
      }}
    >
      {text.slice(0, typedCount)}
    </div>
  );
}
