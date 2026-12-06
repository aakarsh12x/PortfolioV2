"use client";

import { useEffect, useRef } from "react";
import type { EcosystemHandle } from "@/engine/ecosystem";

const STORAGE_KEY = "portfolio:ascii-mode";
const MODE_EVENT = "portfolio:ascii-mode-change";

function readReducedMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "reduced") return true;
    if (saved === "on") return false;
  } catch {
    // Ignore storage access errors
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function EcosystemCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<EcosystemHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const mountEngine = async () => {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        await document.fonts.ready;
      }
      const mod = await import("@/engine/ecosystem");
      if (cancelled) return;
      const eco = mod.createEcosystem(canvas, {
        reducedMotion: readReducedMode(),
        density: 1,
      });
      handleRef.current = eco;
      eco.start();
    };

    const w = window as Window & {
      requestIdleCallback?: (
        cb: IdleRequestCallback,
        opts?: IdleRequestOptions
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === "function") {
      idleHandle = w.requestIdleCallback(() => {
        void mountEngine();
      }, { timeout: 600 });
    } else {
      timeoutHandle = window.setTimeout(() => {
        void mountEngine();
      }, 120);
    }

    const syncMode = () => {
      const reduced = readReducedMode();
      document.documentElement.dataset.asciiMode = reduced ? "reduced" : "on";
      handleRef.current?.setReduced(reduced);
    };
    document.documentElement.dataset.asciiMode = readReducedMode() ? "reduced" : "on";
    const onPlant = (e: Event) => {
      const nx = (e as CustomEvent<number>).detail;
      handleRef.current?.plantFlower(typeof nx === "number" ? nx : 0.5);
    };
    const onGust = () => {
      handleRef.current?.triggerGust(1.6);
    };
    const onAttractor = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number }>).detail;
      handleRef.current?.pulseAttractor(detail?.x ?? 0.5, detail?.y ?? 0.5);
    };
    const onDensity = (e: Event) => {
      const d = (e as CustomEvent<number>).detail;
      if (typeof d === "number") handleRef.current?.setDensity(d);
    };

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", syncMode);
    window.addEventListener(MODE_EVENT, syncMode);
    window.addEventListener("storage", syncMode);
    window.addEventListener("eco:plant", onPlant);
    window.addEventListener("eco:gust", onGust);
    window.addEventListener("eco:attractor", onAttractor);
    window.addEventListener("eco:density", onDensity);

    return () => {
      cancelled = true;
      mq.removeEventListener("change", syncMode);
      window.removeEventListener(MODE_EVENT, syncMode);
      window.removeEventListener("storage", syncMode);
      window.removeEventListener("eco:plant", onPlant);
      window.removeEventListener("eco:gust", onGust);
      window.removeEventListener("eco:attractor", onAttractor);
      window.removeEventListener("eco:density", onDensity);
      if (idleHandle !== null && typeof w.cancelIdleCallback === "function") {
        w.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
      if (handleRef.current) {
        handleRef.current.destroy();
        handleRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: [
            "linear-gradient(180deg, oklch(0.13 0.022 250 / 0.58) 0%, oklch(0.07 0.012 250 / 0.22) 22%, transparent 46%)",
            "radial-gradient(ellipse 40% 20% at 78% 92%, oklch(0.76 0.075 10 / 0.08) 0%, transparent 75%)",
            "radial-gradient(ellipse 68% 42% at 76% 100%, oklch(0.55 0.065 155 / 0.24) 0%, oklch(0.38 0.05 155 / 0.10) 48%, transparent 78%)",
            "linear-gradient(0deg, oklch(0.12 0.018 155 / 0.55) 0%, transparent 30%)",
          ].join(", "),
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
    </>
  );
}
