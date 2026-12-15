import {
  buildInkSortedRamp,
  createGlyphAtlas,
  measureMonoAspectRatio,
  type GlyphAtlas,
} from "./atlas";
import { FireflyLayer } from "./fireflies";
import { GardenLayer, type GardenTelemetry } from "./garden";
import {
  CellGrid,
  computeGridMetrics,
  type CoverageMetrics,
} from "./grid";
import { createNoiseField, type NoiseField } from "./noise";

export interface EcosystemOptions {
  reducedMotion?: boolean;
  density?: number;
}

export interface EcosystemStats {
  fps: number;
  workP50Ms: number;
  workP95Ms: number;
  frameP50Ms: number;
  frameP95Ms: number;
  dirtyCells: number;
  totalCells: number;
  activeLoop: boolean;
}

export interface EcosystemHandle {
  start: () => void;
  stop: () => void;
  setDensity: (density: number) => void;
  setReduced: (reduced: boolean) => void;
  plantFlower: (normalizedX: number) => void;
  triggerGust: (strength?: number) => void;
  pulseAttractor: (normalizedX: number, normalizedY: number) => void;
  destroy: () => void;
  getStats: () => EcosystemStats;
}

const SAMPLE_SIZE = 120;
const DEFAULT_MONO_FONT =
  '"Departure Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function resolveMonoFontFamily(): string {
  if (typeof document === "undefined") return DEFAULT_MONO_FONT;
  const computed = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-mono")
    .trim();
  const bodyFont = getComputedStyle(document.body).fontFamily.trim();
  if (computed) return `${computed}, monospace`;
  if (bodyFont) return bodyFont;
  return DEFAULT_MONO_FONT;
}

declare global {
  interface Window {
    __fps?: number;
    __ecosystemStats?: EcosystemStats;
    __ecosystemDebug?: () => {
      reducedMotion: boolean;
      pausedByVisibility: boolean;
      activeCount: number;
      orbitingCount: number;
      perchingCount: number;
    };
    __gardenV3Stats?: () => {
      coverage: CoverageMetrics | null;
      garden: GardenTelemetry;
    };
  }
}

export function createEcosystem(
  canvas: HTMLCanvasElement,
  lightCanvas: HTMLCanvasElement,
  options: EcosystemOptions = {}
): EcosystemHandle {
  const ctx = canvas.getContext("2d", { alpha: true });
  const seed = 0x51a7c9e3;
  const noise: NoiseField = createNoiseField(seed);
  const garden = new GardenLayer(seed);
  const fireflies = new FireflyLayer(lightCanvas, seed);

  let reducedMotion = Boolean(options.reducedMotion);
  let density = Math.max(0.25, Math.min(1.5, options.density ?? 1));
  let destroyed = false;
  let rafId = 0;
  let running = false;
  let pausedByVisibility = false;
  let resizeTimer = 0;

  let pointerX = -9999;
  let pointerY = -9999;
  let pointerVx = 0;
  let pointerVy = 0;
  let pointerActive = false;
  let lastPointerMoveTs = 0;
  let prevPointerX = -9999;
  let prevPointerY = -9999;
  let prevPointerTs = 0;
  let pointerSpeed = 0;

  let scrollFactor = 0;
  let avoidDirty = true;

  let atlas: GlyphAtlas | null = null;
  let grid: CellGrid | null = null;

  // Quality governor state (step down if p95 > 15ms for >= 2s)
  let highLoadDuration = 0;
  let qualityLevel = 0;

  // Pre-allocated frame-time sampler buffers (zero GC in loop)
  const workSamples = new Float64Array(SAMPLE_SIZE);
  const frameSamples = new Float64Array(SAMPLE_SIZE);
  const scratchSort = new Float64Array(SAMPLE_SIZE);
  let sampleIdx = 0;
  let sampleCount = 0;
  let lastFrameTs = 0;
  let lastStatsUpdateTs = 0;
  let lastDirtyCells = 0;

  const stats: EcosystemStats = {
    fps: 0,
    workP50Ms: 0,
    workP95Ms: 0,
    frameP50Ms: 0,
    frameP95Ms: 0,
    dirtyCells: 0,
    totalCells: 0,
    activeLoop: false,
  };

  function percentile(buf: Float64Array, count: number, pct: number): number {
    if (count === 0) return 0;
    for (let i = 0; i < count; i++) scratchSort[i] = buf[i];
    for (let i = 1; i < count; i++) {
      const key = scratchSort[i];
      let j = i - 1;
      while (j >= 0 && scratchSort[j] > key) {
        scratchSort[j + 1] = scratchSort[j];
        j--;
      }
      scratchSort[j + 1] = key;
    }
    const idx = Math.min(count - 1, Math.floor((count - 1) * pct));
    return scratchSort[idx];
  }

  function refreshAvoidMask(): void {
    if (!grid || typeof document === "undefined") return;
    const els = document.querySelectorAll("[data-ascii-avoid]");
    const rects: DOMRect[] = [];
    for (let i = 0; i < els.length; i++) {
      rects.push(els[i].getBoundingClientRect());
    }
    grid.updateAvoidMask(rects);
    avoidDirty = false;
  }

  function publishStats(now: number): void {
    const workP50 = percentile(workSamples, sampleCount, 0.5);
    const workP95 = percentile(workSamples, sampleCount, 0.95);
    const frameP50 = percentile(frameSamples, sampleCount, 0.5);
    const frameP95 = percentile(frameSamples, sampleCount, 0.95);
    const fps = frameP50 > 0 ? Math.round(1000 / frameP50) : 0;

    stats.fps = fps;
    stats.workP50Ms = Number(workP50.toFixed(3));
    stats.workP95Ms = Number(workP95.toFixed(3));
    stats.frameP50Ms = Number(frameP50.toFixed(3));
    stats.frameP95Ms = Number(frameP95.toFixed(3));
    stats.dirtyCells = lastDirtyCells;
    stats.totalCells = grid?.metrics.totalCells ?? 0;
    stats.activeLoop = running;

    if (typeof window !== "undefined") {
      window.__fps = fps;
      window.__ecosystemStats = stats;
      window.__ecosystemDebug = () => ({
        reducedMotion,
        pausedByVisibility,
        ...fireflies.getDebugSummary(),
      });
      window.__gardenV3Stats = () => ({
        coverage: grid ? grid.computeCoverage() : null,
        garden: garden.getTelemetry(),
      });
    }
    lastStatsUpdateTs = now;
  }

  function rebuildSurface(): void {
    if (destroyed || !ctx) return;
    const monoFont = resolveMonoFontFamily();
    const aspectRatio = measureMonoAspectRatio(monoFont);
    const inkRamp = buildInkSortedRamp([".", ":", "-", "=", "+", "*", "#", "%", "@"], monoFont);
    garden.setInkRamp(inkRamp);
    const metrics = computeGridMetrics(
      window.innerWidth,
      window.innerHeight,
      window.devicePixelRatio || 1,
      aspectRatio
    );

    canvas.width = Math.round(metrics.width * metrics.dpr);
    canvas.height = Math.round(metrics.height * metrics.dpr);
    canvas.style.width = `${metrics.width}px`;
    canvas.style.height = `${metrics.height}px`;

    atlas?.destroy();
    atlas = createGlyphAtlas(
      metrics.cellW,
      metrics.cellH,
      metrics.dpr,
      monoFont
    );
    grid = new CellGrid(metrics);
    garden.resize(
      metrics.cols,
      metrics.rows,
      metrics.cellW,
      metrics.cellH,
      metrics.width,
      metrics.height,
      density
    );
    fireflies.configure(metrics, monoFont, density);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sampleIdx = 0;
    sampleCount = 0;
    highLoadDuration = 0;
    avoidDirty = true;
  }

  function renderFrame(ts: number): void {
    if (!grid || !atlas || !ctx) return;
    const t0 = performance.now();
    const dtSec =
      lastFrameTs > 0
        ? Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) * 0.001))
        : 0.0167;

    if (avoidDirty) {
      refreshAvoidMask();
    }

    const idleMs = pointerActive ? Math.max(0, ts - lastPointerMoveTs) : 0;
    if (idleMs > 80) {
      pointerSpeed *= Math.exp(-dtSec * 12);
      pointerVx *= Math.exp(-dtSec * 12);
      pointerVy *= Math.exp(-dtSec * 12);
    }

    const scrollY = window.scrollY || 0;
    const targetScrollT = Math.max(
      0,
      Math.min(1, scrollY / Math.max(240, grid.metrics.height * 0.65))
    );
    scrollFactor = reducedMotion
      ? targetScrollT
      : scrollFactor + (targetScrollT - scrollFactor) * Math.min(1, dtSec * 6.0);

    garden.update(
      dtSec,
      ts * 0.001,
      noise,
      pointerX,
      pointerY,
      pointerVx,
      pointerVy,
      pointerActive,
      reducedMotion,
      scrollFactor
    );

    grid.clearNext();
    garden.render(
      grid,
      noise,
      ts * 0.001,
      pointerX,
      pointerY,
      pointerActive,
      reducedMotion
    );
    lastDirtyCells = grid.flush(ctx, atlas);
    fireflies.render(grid, garden, dtSec, reducedMotion, pointerX, pointerY, idleMs, pointerSpeed);

    const t1 = performance.now();
    const workMs = t1 - t0;
    const frameMs = lastFrameTs > 0 ? ts - lastFrameTs : 16.67;
    lastFrameTs = ts;

    workSamples[sampleIdx] = workMs;
    frameSamples[sampleIdx] = frameMs;
    sampleIdx = (sampleIdx + 1) % SAMPLE_SIZE;
    if (sampleCount < SAMPLE_SIZE) sampleCount++;

    if (ts - lastStatsUpdateTs >= 250 || sampleCount === 1) {
      publishStats(ts);
      // Quality governor: step down if p95 > 15ms sustained for 2s
      if (sampleCount >= 40 && stats.workP95Ms > 15.0) {
        highLoadDuration += 0.25;
        if (highLoadDuration >= 2.0 && qualityLevel < 5) {
          qualityLevel++;
          garden.setQualityLevel(qualityLevel);
          highLoadDuration = 0;
        }
      } else {
        highLoadDuration = Math.max(0, highLoadDuration - 0.25);
      }
    }
  }

  // A motionless garden only needs a new frame on resize or after input.
  function requestFrame(): void {
    if (running && !destroyed && !pausedByVisibility && !rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function tick(ts: number): void {
    rafId = 0;
    if (!running || destroyed || pausedByVisibility) {
      return;
    }
    renderFrame(ts);
    if (!reducedMotion) requestFrame();
    else stats.activeLoop = false;
  }

  const onResize = () => {
    if (destroyed) return;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      rebuildSurface();
      requestFrame();
    }, 150);
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = e.target === canvas && e.pointerType !== "touch";
    lastPointerMoveTs = now;
    if (prevPointerTs > 0) {
      const dt = Math.max(0.004, (now - prevPointerTs) * 0.001);
      const dx = pointerX - prevPointerX;
      const dy = pointerY - prevPointerY;
      pointerVx = dx / dt;
      pointerVy = dy / dt;
      pointerSpeed = Math.hypot(pointerVx, pointerVy);
    }
    prevPointerX = pointerX;
    prevPointerY = pointerY;
    prevPointerTs = now;
    if (!reducedMotion) {
      garden.recordScramblePointer(pointerX, pointerY);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (reducedMotion || e.target !== canvas) return;
    garden.triggerPulse(e.clientX, e.clientY);
    if (e.pointerType === "touch") {
      fireflies.attractTap(e.clientX, e.clientY);
    }
  };

  const onPointerLeave = () => {
    pointerActive = false;
    pointerX = -9999;
    pointerY = -9999;
    pointerVx = 0;
    pointerVy = 0;
    pointerSpeed = 0;
    prevPointerTs = 0;
  };

  const onScroll = () => {
    avoidDirty = true;
    requestFrame();
  };

  const onVisibilityChange = () => {
    if (destroyed) return;
    if (document.hidden) {
      pausedByVisibility = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      stats.activeLoop = false;
    } else {
      pausedByVisibility = false;
      if (running && rafId === 0) {
        lastFrameTs = 0;
        stats.activeLoop = true;
        rafId = window.requestAnimationFrame(tick);
      }
    }
  };

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  rebuildSurface();
  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!destroyed) {
        rebuildSurface();
        requestFrame();
      }
    });
  }

  function start(): void {
    if (destroyed || running) return;
    running = true;
    lastFrameTs = 0;
    pausedByVisibility = document.hidden;
    stats.activeLoop = !pausedByVisibility;
    if (!pausedByVisibility) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stop(): void {
    if (!running && rafId === 0) return;
    running = false;
    stats.activeLoop = false;
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function setDensity(nextDensity: number): void {
    density = Math.max(0.25, Math.min(1.5, nextDensity));
    if (grid) {
      fireflies.configure(grid.metrics, resolveMonoFontFamily(), density);
      garden.resize(
        grid.metrics.cols,
        grid.metrics.rows,
        grid.metrics.cellW,
        grid.metrics.cellH,
        grid.metrics.width,
        grid.metrics.height,
        density
      );
    }
    requestFrame();
  }

  function setReduced(nextReduced: boolean): void {
    if (reducedMotion === nextReduced) return;
    reducedMotion = nextReduced;
    avoidDirty = true;
    requestFrame();
  }

  function plantFlower(normalizedX: number): void {
    if (destroyed) return;
    garden.plantFlower(normalizedX, true);
    avoidDirty = true;
    requestFrame();
  }

  function triggerGust(strength?: number): void {
    if (destroyed || reducedMotion) return;
    garden.triggerGust(strength);
    avoidDirty = true;
  }

  function pulseAttractor(normalizedX: number, normalizedY: number): void {
    if (destroyed || reducedMotion || !grid) return;
    const x = Math.max(0, Math.min(1, normalizedX)) * grid.metrics.width;
    const y = Math.max(0, Math.min(1, normalizedY)) * grid.metrics.height;
    fireflies.attractTap(x, y);
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    stop();
    if (resizeTimer) {
      window.clearTimeout(resizeTimer);
      resizeTimer = 0;
    }
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerleave", onPointerLeave);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    if (window.__ecosystemStats === stats) {
      delete window.__fps;
      delete window.__ecosystemStats;
      delete window.__ecosystemDebug;
      delete window.__gardenV3Stats;
    }
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    lightCanvas.width = lightCanvas.height = 0;
    atlas?.destroy();
    atlas = null;
    grid = null;
    stats.activeLoop = false;
  }

  return {
    start,
    stop,
    setDensity,
    setReduced,
    plantFlower,
    triggerGust,
    pulseAttractor,
    destroy,
    getStats: () => ({ ...stats }),
  };
}
