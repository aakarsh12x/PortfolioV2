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

function scrambleLine(
  target: string,
  progress: number,
  elapsed: number,
  seedOffset: number
): string {
  const chars = Array.from(target);
  const settled = Math.floor(progress * chars.length);
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === " ") {
      out += " ";
    } else if (i < settled) {
      out += chars[i];
    } else {
      const idx = Math.floor((elapsed * 0.04 + (i + seedOffset) * 3) % RAMP.length);
      out += RAMP[idx];
    }
  }
  return out;
}

export function HeroTitleScramble({
  id,
  firstName,
  lastName,
}: {
  id: string;
  firstName: string;
  lastName: string;
}) {
  const [phase, setPhase] = useState<"idle" | "scrambling" | "resolving" | "done">(
    "idle"
  );
  const [lines, setLines] = useState<[string, string]>([firstName, lastName]);

  useEffect(() => {
    if (shouldReduceMotion()) return;

    let rafId = 0;
    let resolveTimer = 0;
    const startTs = performance.now();
    const durationMs = 700;

    const frame = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / durationMs);
      setLines([
        scrambleLine(firstName, progress, elapsed, 1),
        scrambleLine(lastName, Math.max(0, (progress - 0.12) / 0.88), elapsed, 9),
      ]);

      if (progress < 0.78) {
        setPhase("scrambling");
        rafId = window.requestAnimationFrame(frame);
      } else {
        setPhase("resolving");
        resolveTimer = window.setTimeout(() => {
          setPhase("done");
        }, 200);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resolveTimer) window.clearTimeout(resolveTimer);
    };
  }, [firstName, lastName]);

  const showOverlay = phase === "scrambling" || phase === "resolving";
  const displayOpacity = phase === "scrambling" ? "opacity-0" : "opacity-100";
  const overlayOpacity = phase === "scrambling" ? "opacity-100" : "opacity-0";

  return (
    <div data-ascii-avoid="true" className="relative inline-block w-fit max-w-full">
      <h1
        id={id}
        className={`hero-h1 hero-ink-bleed text-[var(--text)] transition-opacity duration-200 ${displayOpacity}`}
      >
        <span className="block font-normal not-italic">{firstName}</span>
        <span
          className="block italic"
          style={{ paddingLeft: "calc(4 * var(--cell-w))" }}
        >
          {lastName}
        </span>
      </h1>

      {showOverlay && (
        <div
          aria-hidden="true"
          className={`font-mono-ui hero-h1 pointer-events-none absolute inset-0 flex flex-col justify-between text-[var(--stem)] transition-opacity duration-200 ${overlayOpacity}`}
        >
          <span className="block">{lines[0]}</span>
          <span
            className="block"
            style={{ paddingLeft: "calc(4 * var(--cell-w))" }}
          >
            {lines[1]}
          </span>
        </div>
      )}
    </div>
  );
}
