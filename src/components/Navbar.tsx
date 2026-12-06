"use client";

import { useEffect, useState } from "react";
import { SITE_INFO } from "@/content/site";

export type AsciiMode = "on" | "reduced";

const STORAGE_KEY = "portfolio:ascii-mode";
const MODE_EVENT = "portfolio:ascii-mode-change";

const NAV_ITEMS = [
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Work", href: "#work", id: "work" },
  { label: "About", href: "#about", id: "about" },
  { label: "Playground", href: "#playground", id: "playground" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const;

function getPreferredMode(): AsciiMode {
  if (typeof window === "undefined") return "on";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "reduced" || saved === "on") return saved;
  } catch {
    // Ignore storage read failure
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "reduced"
    : "on";
}

export function Navbar({
  onModeChange,
}: {
  onModeChange?: (mode: AsciiMode) => void;
}) {
  const [mode, setMode] = useState<AsciiMode>("on");
  const [activeId, setActiveId] = useState<string>("");
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const sync = () => {
      const next = getPreferredMode();
      setMode(next);
      document.documentElement.dataset.asciiMode = next;
    };
    sync();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", sync);
    window.addEventListener(MODE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener(MODE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.asciiMode = mode;
    onModeChange?.(mode);
  }, [mode, onModeChange]);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        if (window.scrollY < 160) {
          setActiveId("");
          return;
        }
        let bestId = "";
        let bestScore = 0;
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestScore) {
            bestScore = ratio;
            bestId = id;
          }
        }
        if (bestId) setActiveId(bestId);
      },
      { rootMargin: "-18% 0px -45% 0px", threshold: [0, 0.15, 0.35, 0.6] }
    );

    for (const el of elements) observer.observe(el);

    const onScroll = () => {
      if (window.scrollY < 160) setActiveId("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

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
      className="sticky top-0 z-40 backdrop-blur-[8px]"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.72)",
      }}
    >
      <nav
        aria-label="Primary navigation"
        className="content-col flex flex-wrap items-center justify-between gap-x-[calc(2*var(--cell-w))] gap-y-[calc(1*var(--cell-h))] sm:gap-x-[calc(4*var(--cell-w))]"
        style={{
          paddingTop: "calc(1 * var(--cell-h))",
          paddingBottom: "calc(1 * var(--cell-h))",
        }}
      >
        <a
          href="#top"
          aria-label="Aakarsh Singh — back to top"
          className="group flex items-center py-0.5 transition-opacity hover:opacity-95 focus-visible:text-[var(--bloom)]"
        >
          <pre
            aria-hidden="true"
            className="font-mono-ui select-none text-[11px] leading-[1.0] transition-colors group-hover:text-[var(--bloom)]"
            style={{ color: "var(--stem)" }}
          >
            {SITE_INFO.monogram.join("\n")}
          </pre>
          <span className="sr-only">Aakarsh Singh</span>
        </a>

        <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-[calc(2*var(--cell-w))] gap-y-[calc(1*var(--cell-h))] sm:gap-x-[calc(4*var(--cell-w))]">
          <ul className="flex flex-wrap items-center gap-x-[calc(2*var(--cell-w))] sm:gap-x-[calc(4*var(--cell-w))]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`mono-micro transition-colors hover:text-[var(--bloom)] focus-visible:text-[var(--bloom)] ${
                      isActive
                        ? "text-[var(--text)] underline decoration-[var(--bloom)] decoration-1 underline-offset-[6px]"
                        : "text-[var(--text-dim)]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={toggleMode}
            aria-pressed={mode === "reduced"}
            aria-label={`ASCII animation mode: currently ${
              mode === "on" ? "ON" : "REDUCED"
            }. Activate to switch.`}
            className="mono-micro cursor-pointer border transition-colors hover:border-[var(--bloom)] hover:text-[var(--bloom)] focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)] active:text-[var(--bloom)]"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "transparent",
              color: "var(--text-dim)",
              padding: "calc(0.5 * var(--cell-h)) calc(2 * var(--cell-w))",
            }}
          >
            [ ASCII:{" "}
            <span style={{ color: "var(--text)" }}>
              {mode === "on" ? "ON" : "REDUCED"}
            </span>{" "}
            ]
          </button>
        </div>
      </nav>
      <div className="hairline-dashed" aria-hidden="true" />
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>
    </header>
  );
}
