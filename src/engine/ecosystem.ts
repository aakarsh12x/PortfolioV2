import { createGlyphAtlas, type GlyphAtlas } from "./atlas";
import { ButterflyLayer } from "./butterflies";
import { GardenLayer } from "./garden";
import { CellGrid, computeGridMetrics } from "./grid";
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
const FONT_FAMILY =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

declare global {
  interface Window {
    __fps?: number;
    __ecosystemStats?: EcosystemStats;
    __ecosystemDebug?: () => {
      reducedMotion: boolean;
      pausedByVisibility: boolean;
      activeCount: number;
      orbitingCount: number;
      fleeingCount: number;
    };
  }
}

export function createEcosystem(
  canvas: HTMLCanvasElement,
  options: EcosystemOptions = {}
): EcosystemHandle {
  const ctx = canvas.getContext("2d", { alpha: true });
  const seed = 0x51a7c9e3;
  const noise: NoiseField = createNoiseField(seed);
  const garden = new GardenLayer(seed);
  const butterflies = new ButterflyLayer(seed);

  let reducedMotion = Boolean(options.reducedMotion);
  let density = Math.max(0.25, Math.min(1.5, options.density ?? 1));
  let destroyed = false;
  let rafId = 0;
  let running = false;
  let pausedByVisibility = false;
  let resizeTimer = 0;

  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;
  let lastPointerMoveTs = 0;
  let prevPointerX = -9999;
  let prevPointerY = -9999;
  let prevPointerTs = 0;
  let pointerSpeed = 0;

  let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

  let atlas: GlyphAtlas | null = null;
  let grid: CellGrid | null = null;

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
        ...butterflies.getDebugSummary(),
      });
    }
    lastStatsUpdateTs = now;
  }

  function rebuildSurface(): void {
    if (destroyed || !ctx) return;
    const metrics = computeGridMetrics(
      window.innerWidth,
      window.innerHeight,
      window.devicePixelRatio || 1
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
      FONT_FAMILY
    );
    grid = new CellGrid(metrics);
    garden.resize(metrics.cols, metrics.rows, metrics.width, density);
    butterflies.configure(metrics.width, metrics.height, reducedMotion);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function renderFrame(ts: number): void {
    if (!grid || !atlas || !ctx) return;
    const t0 = performance.now();
    const dtSec =
      lastFrameTs > 0
        ? Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) * 0.001))
        : 0.0167;

    // Decay pointer speed quickly when stationary
    const idleMs = pointerActive ? Math.max(0, ts - lastPointerMoveTs) : 0;
    if (idleMs > 80) {
      pointerSpeed *= Math.exp(-dtSec * 12);
    }

    const scrollY = window.scrollY || 0;

    garden.update(
      dtSec,
      pointerX,
      pointerY,
      pointerActive,
      grid.metrics.cellW,
      grid.metrics.cellH,
      reducedMotion
    );

    butterflies.update(
      dtSec,
      ts * 0.001,
      noise,
      scrollY,
      pointerX,
      pointerY,
      pointerActive,
      idleMs,
      pointerSpeed,
      reducedMotion
    );

    grid.clearNext();
    garden.render(grid, noise, ts * 0.001, reducedMotion);
    butterflies.render(grid, scrollY, reducedMotion);
    lastDirtyCells = grid.flush(ctx, atlas);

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
    }
  }

  function tick(ts: number): void {
    if (!running || destroyed || pausedByVisibility) {
      rafId = 0;
      return;
    }
    renderFrame(ts);
    rafId = window.requestAnimationFrame(tick);
  }

  const onResize = () => {
    if (destroyed) return;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      rebuildSurface();
    }, 150);
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = true;
    lastPointerMoveTs = now;
    if (prevPointerTs > 0) {
      const dt = Math.max(0.004, (now - prevPointerTs) * 0.001);
      const dist = Math.hypot(pointerX - prevPointerX, pointerY - prevPointerY);
      pointerSpeed = dist / dt;
    }
    prevPointerX = pointerX;
    prevPointerY = pointerY;
    prevPointerTs = now;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch" && !reducedMotion) {
      butterflies.attractTap(e.clientX, e.clientY);
    }
  };

  const onPointerLeave = () => {
    pointerActive = false;
    pointerX = -9999;
    pointerY = -9999;
    pointerSpeed = 0;
  };

  const onScroll = () => {
    const curY = window.scrollY || 0;
    const vel = curY - lastScrollY;
    lastScrollY = curY;
    if (!reducedMotion) {
      butterflies.applyScrollDrift(vel);
    }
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
      garden.resize(
        grid.metrics.cols,
        grid.metrics.rows,
        grid.metrics.width,
        density
      );
    }
  }

  function setReduced(nextReduced: boolean): void {
    if (reducedMotion === nextReduced) return;
    reducedMotion = nextReduced;
    if (grid) {
      butterflies.configure(
        grid.metrics.width,
        grid.metrics.height,
        reducedMotion
      );
    }
  }

  function plantFlower(normalizedX: number): void {
    if (destroyed) return;
    garden.plantFlower(normalizedX);
  }

  function triggerGust(strength?: number): void {
    if (destroyed || reducedMotion) return;
    garden.triggerGust(strength);
  }

  function pulseAttractor(normalizedX: number, normalizedY: number): void {
    if (destroyed || reducedMotion || !grid) return;
    const x = Math.max(0, Math.min(1, normalizedX)) * grid.metrics.width;
    const y = Math.max(0, Math.min(1, normalizedY)) * grid.metrics.height;
    butterflies.attractTap(x, y);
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
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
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
