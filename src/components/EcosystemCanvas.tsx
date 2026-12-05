"use client";

import { useEffect, useRef } from "react";
import {
  createEcosystem,
  type EcosystemHandle,
} from "@/engine/ecosystem";

interface EcosystemCanvasProps {
  reducedMotion: boolean;
  density?: number;
  onEngineReady?: (handle: EcosystemHandle | null) => void;
}

export function EcosystemCanvas({
  reducedMotion,
  density = 1,
  onEngineReady,
}: EcosystemCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<EcosystemHandle | null>(null);
  const initialReducedRef = useRef(reducedMotion);
  const initialDensityRef = useRef(density);
  const onEngineReadyRef = useRef(onEngineReady);

  useEffect(() => {
    onEngineReadyRef.current = onEngineReady;
  }, [onEngineReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const mountEngine = () => {
      if (cancelled) return;
      const eco = createEcosystem(canvas, {
        reducedMotion: initialReducedRef.current,
        density: initialDensityRef.current,
      });
      handleRef.current = eco;
      eco.start();
      onEngineReadyRef.current?.(eco);
    };

    const w = window as Window & {
      requestIdleCallback?: (
        cb: IdleRequestCallback,
        opts?: IdleRequestOptions
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === "function") {
      idleHandle = w.requestIdleCallback(mountEngine, { timeout: 250 });
    } else {
      timeoutHandle = window.setTimeout(mountEngine, 32);
    }

    return () => {
      cancelled = true;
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
      onEngineReadyRef.current?.(null);
    };
  }, []);

  useEffect(() => {
    initialReducedRef.current = reducedMotion;
    handleRef.current?.setReduced(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    initialDensityRef.current = density;
    handleRef.current?.setDensity(density);
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
