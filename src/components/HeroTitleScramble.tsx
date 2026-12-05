"use client";

import { useEffect, useState } from "react";

const RAMP = ".:-=+*#%@";
const STORAGE_KEY = "portfolio:ascii-mode";

function shouldReduceMotion(): boolean {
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

export function HeroTitleScramble({
  id,
  text,
}: {
  id: string;
  text: string;
}) {
  const [phase, setPhase] = useState<"idle" | "scrambling" | "resolving" | "done">(
    "idle"
  );
  const [scrambled, setScrambled] = useState<string>(text);

  useEffect(() => {
    if (shouldReduceMotion()) {
      return;
    }

    let rafId = 0;
    let resolveTimer = 0;
    const startTs = performance.now();
    const durationMs = 520;
    const chars = Array.from(text);

    const frame = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / durationMs);
      const settledCount = Math.floor(progress * chars.length);

      let out = "";
      for (let i = 0; i < chars.length; i++) {
        if (chars[i] === " ") {
          out += " ";
        } else if (i < settledCount) {
          out += chars[i];
        } else {
          const idx = Math.floor((elapsed * 0.045 + i * 3) % RAMP.length);
          out += RAMP[idx];
        }
      }

      setScrambled(out);

      if (progress < 0.72) {
        setPhase("scrambling");
        rafId = window.requestAnimationFrame(frame);
      } else {
        setPhase("resolving");
        resolveTimer = window.setTimeout(() => {
          setPhase("done");
        }, 210);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resolveTimer) window.clearTimeout(resolveTimer);
    };
  }, [text]);

  const showScrambleOverlay = phase === "scrambling" || phase === "resolving";
  const displayOpacity =
    phase === "scrambling" ? "opacity-0" : "opacity-100";
  const overlayOpacity =
    phase === "scrambling" ? "opacity-100" : "opacity-0";

  return (
    <div className="relative">
      <h1
        id={id}
        className={`hero-h1 hero-ink-bleed break-words text-[var(--text)] transition-opacity duration-200 ${displayOpacity}`}
      >
        {text}
      </h1>

      {showScrambleOverlay && (
        <div
          aria-hidden="true"
          className={`font-mono-ui pointer-events-none absolute inset-0 flex items-center text-[clamp(2rem,4.6vw,4.5rem)] leading-[1.05] tracking-[0.04em] text-[var(--stem)] transition-opacity duration-200 ${overlayOpacity}`}
        >
          <span>{scrambled}</span>
        </div>
      )}
    </div>
  );
}

