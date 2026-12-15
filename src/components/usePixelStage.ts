"use client";

import { useEffect, useRef } from "react";

export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number,
  elapsed: number, pointer: { x: number; y: number }, night: boolean) => void;

// One CSS pixel per cell keeps edges crisp on retina displays. Large scenes stop
// painting when another section is visible or the tab is in the background.
export function usePixelStage(draw: Paint, night = false) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -1000, y: -1000 };
    const area = canvas.parentElement!;
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    let last = 0;
    let touchTimer = 0;

    function record(event: PointerEvent) {
      if (!visible || motion.matches) return;
      const box = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      if (event.pointerType === "touch") {
        clearTimeout(touchTimer);
        touchTimer = window.setTimeout(leave, 1800);
      }
    }
    function leave(event?: PointerEvent) {
      if (event?.pointerType === "touch") return;
      pointer.x = pointer.y = -1000;
    }
    function paint() {
      if (!canvas || !ctx) return;
      const {width, height} = canvas;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      draw(ctx, width, height, motion.matches ? 0 : elapsed, pointer, night);
      ctx.restore();
    }
    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        elapsed += Math.min(.1, (now - last) / 1000);
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      const active = visible && !motion.matches && !document.hidden;
      area.toggleAttribute("data-moving", active);
      if (!visible || document.hidden) return;
      leave();
      last = performance.now();
      paint();
      if (active) frame = requestAnimationFrame(tick);
    }
    const bounds = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      // Paint a still frame before the visitor scrolls the scene into view.
      paint();
    });
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    bounds.observe(canvas);
    viewport.observe(canvas);
    area.addEventListener("pointerdown", record);
    area.addEventListener("pointermove", record);
    area.addEventListener("pointerleave", leave);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      viewport.disconnect();
      clearTimeout(touchTimer);
      area.removeEventListener("pointerdown", record);
      area.removeEventListener("pointermove", record);
      area.removeEventListener("pointerleave", leave);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [night, draw]);
  return ref;
}
