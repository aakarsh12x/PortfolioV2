"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SITE_INFO } from "@/content/site";

export type AsciiMode = "on" | "reduced";

const STORAGE_KEY = "portfolio:ascii-mode";
const MODE_EVENT = "portfolio:ascii-mode-change";

const NAV_ITEMS = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Playground", href: "#playground" },
  { label: "Contact", href: "#contact" },
] as const;

function readClientAsciiMode(): AsciiMode {
  if (typeof window === "undefined") return "on";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "on" || saved === "reduced") return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "reduced"
    : "on";
}

function subscribeAsciiMode(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onChange = () => callback();
  mq.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener(MODE_EVENT, onChange);
  return () => {
    mq.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(MODE_EVENT, onChange);
  };
}

interface NavbarProps {
  onModeChange?: (mode: AsciiMode) => void;
}

export function Navbar({ onModeChange }: NavbarProps) {
  const mode = useSyncExternalStore<AsciiMode>(
    subscribeAsciiMode,
    readClientAsciiMode,
    () => "on"
  );
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    document.documentElement.dataset.asciiMode = mode;
    onModeChange?.(mode);
  }, [mode, onModeChange]);

  const toggleMode = () => {
    const next: AsciiMode = mode === "on" ? "reduced" : "on";
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    window.dispatchEvent(new Event(MODE_EVENT));
    setAnnouncement(
      next === "reduced"
        ? "ASCII ecosystem set to reduced motion mode."
        : "ASCII ecosystem set to full active mode."
    );
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-[8px]"
      style={{
        borderColor: "var(--hairline)",
        backgroundColor: "rgba(0, 0, 0, 0.72)",
      }}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <a
          href="#top"
          aria-label="Aakarsh Singh — back to top"
          className="group flex items-center gap-3 rounded-sm py-0.5 transition-opacity hover:opacity-90"
        >
          <pre
            aria-hidden="true"
            className="font-mono-ui select-none text-[11px] leading-[1.0] transition-colors group-hover:text-[var(--text)]"
            style={{ color: "var(--stem)" }}
          >
            {SITE_INFO.monogram.join("\n")}
          </pre>
          <span className="sr-only">Aakarsh Singh</span>
        </a>

        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 sm:gap-x-6">
          <ul className="flex items-center gap-3 sm:gap-5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="mono-micro text-[var(--text-dim)] transition-colors hover:text-[var(--text)]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={toggleMode}
            aria-pressed={mode === "reduced"}
            aria-label={`ASCII animation mode: currently ${
              mode === "on" ? "ON" : "REDUCED"
            }. Activate to switch.`}
            className="mono-micro cursor-pointer border px-2.5 py-1.5 transition-colors"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
            }}
          >
            <span className="text-[var(--text-dim)]">[ ASCII: </span>
            <span
              style={{
                color: mode === "reduced" ? "var(--bloom-hi)" : "var(--leaf-b)",
              }}
            >
              {mode === "on" ? "ON" : "REDUCED"}
            </span>
            <span className="text-[var(--text-dim)]"> ]</span>
          </button>
        </div>
      </nav>
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>
    </header>
  );
}
