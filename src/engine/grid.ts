import { BUCKET_COUNT, BUCKET_LUMA, type GlyphAtlas } from "./atlas";

const MAX_CELLS = 46_000;
const ALPHA_STEPS = 16;

export interface GridMetrics {
  cols: number;
  rows: number;
  totalCells: number;
  cellW: number;
  cellH: number;
  width: number;
  height: number;
  dpr: number;
}

export interface CoverageMetrics {
  bottomNonEmptyRatio: number;
  midMarginNonEmptyRatio: number;
  heroValleyNonEmptyRatio: number;
  maxAvoidLuminance: number;
  avoidPlantCount: number;
}

export function computeGridMetrics(
  viewportW: number,
  viewportH: number,
  dpr: number,
  monoAspectRatio = 0.636
): GridMetrics {
  const w = Math.max(320, Math.floor(viewportW));
  const h = Math.max(240, Math.floor(viewportH));
  const safeDpr = Math.min(2, Math.max(1, dpr));
  const isMobile = w < 768;

  // Derive cell dimensions from measured monospace advance ratio and snap to whole device pixels
  let rawH = isMobile ? 8 : 7;
  let rawW = rawH * monoAspectRatio;
  let cellH = Math.round(rawH * safeDpr) / safeDpr;
  let cellW = Math.max(4, Math.round(rawW * safeDpr) / safeDpr);

  let cols = Math.max(24, Math.floor(w / cellW));
  let rows = Math.max(16, Math.floor(h / cellH));

  if (cols * rows > MAX_CELLS) {
    const scale = Math.sqrt((cols * rows) / MAX_CELLS);
    rawH = Math.ceil(rawH * scale);
    rawW = rawH * monoAspectRatio;
    cellH = Math.round(rawH * safeDpr) / safeDpr;
    cellW = Math.max(4, Math.round(rawW * safeDpr) / safeDpr);
    cols = Math.max(24, Math.floor(w / cellW));
    rows = Math.max(16, Math.floor(h / cellH));
  }

  return {
    cols,
    rows,
    totalCells: cols * rows,
    cellW,
    cellH,
    width: w,
    height: h,
    dpr: safeDpr,
  };
}

export class CellGrid {
  metrics: GridMetrics;
  prevGlyph: Uint16Array;
  prevBucket: Uint8Array;
  prevAlpha: Uint8Array;

  nextGlyph: Uint16Array;
  nextBucket: Uint8Array;
  nextAlpha: Uint8Array;
  nextPriority: Uint8Array;

  // Text-safety mask: 1 where cell lies inside a [data-ascii-avoid] rect
  avoidMask: Uint8Array;
  private plantingSpace: Uint16Array;
  // Hero valley mask: center 55% width, above 40% height (top 40%..60% clear)
  valleyColStart: number;
  valleyColEnd: number;
  valleyRowEnd: number;

  private bucketQueues: Uint32Array[];
  private bucketCounts: Uint32Array;
  private clearQueue: Uint32Array;
  private clearCount = 0;

  constructor(metrics: GridMetrics) {
    this.metrics = metrics;
    const n = metrics.totalCells;

    this.prevGlyph = new Uint16Array(n);
    this.prevBucket = new Uint8Array(n);
    this.prevAlpha = new Uint8Array(n);

    this.nextGlyph = new Uint16Array(n);
    this.nextBucket = new Uint8Array(n);
    this.nextAlpha = new Uint8Array(n);
    this.nextPriority = new Uint8Array(n);
    this.avoidMask = new Uint8Array(n);
    this.plantingSpace = new Uint16Array(metrics.cols);

    this.valleyColStart = 0;
    this.valleyColEnd = Math.floor(metrics.cols * 0.55);
    this.valleyRowEnd = Math.floor(metrics.rows * 0.78);

    this.bucketQueues = Array.from(
      { length: BUCKET_COUNT },
      () => new Uint32Array(n)
    );
    this.bucketCounts = new Uint32Array(BUCKET_COUNT);
    this.clearQueue = new Uint32Array(n);
  }

  updateAvoidMask(rects: readonly DOMRect[]): void {
    this.avoidMask.fill(0);
    const { cols, rows, cellW, cellH } = this.metrics;
    this.plantingSpace.fill(rows);
    for (let r = 0; r < rects.length; r++) {
      const rect = rects[r];
      if (rect.width <= 0 || rect.height <= 0) continue;
      // Exclude plant glyphs inside any [data-ascii-avoid] text rect + 1 cell halo
      const c0 = Math.max(0, Math.floor(rect.left / cellW) - 1);
      const c1 = Math.min(cols - 1, Math.ceil(rect.right / cellW) + 1);
      const r0 = Math.max(0, Math.floor(rect.top / cellH) - 1);
      const r1 = Math.min(rows - 1, Math.ceil(rect.bottom / cellH) + 1);
      // Keep planted flowers below nearby controls, including room to sway.
      for (let c = Math.max(0, c0 - 10); c <= Math.min(cols - 1, c1 + 10); c++) {
        this.plantingSpace[c] = Math.min(this.plantingSpace[c], rows - r1 - 1);
      }
      for (let row = r0; row <= r1; row++) {
        const base = row * cols;
        for (let col = c0; col <= c1; col++) {
          this.avoidMask[base + col] = 1;
        }
      }
    }
  }

  maxStemHeight(col: number): number {
    return Math.max(1, this.plantingSpace[col] - 5);
  }

  isHeroValley(col: number, row: number): boolean {
    return (
      row < this.valleyRowEnd &&
      col >= this.valleyColStart &&
      col < this.valleyColEnd
    );
  }

  clearNext(): void {
    this.nextGlyph.fill(0);
    this.nextBucket.fill(0);
    this.nextAlpha.fill(0);
    this.nextPriority.fill(0);
  }

  setCell(
    col: number,
    row: number,
    glyph: number,
    bucket: number,
    alpha: number,
    priority: number
  ): void {
    const { cols, rows } = this.metrics;
    if (col < 0 || col >= cols || row < 0 || row >= rows || glyph === 0) {
      return;
    }
    const idx = row * cols + col;
    if (priority < this.nextPriority[idx]) return;

    let effAlpha = alpha;
    // Enforce strict text safety under [data-ascii-avoid] rects (+1 cell):
    // Keep plant glyphs out and fade any passing dragonflies.
    if (this.avoidMask[idx] === 1) {
      if (priority < 25) return;
      effAlpha = Math.min(effAlpha, 0.04);
    }

    const alphaQ = Math.max(
      1,
      Math.min(ALPHA_STEPS, Math.round(effAlpha * ALPHA_STEPS))
    );
    this.nextGlyph[idx] = glyph;
    this.nextBucket[idx] = bucket & 15;
    this.nextAlpha[idx] = alphaQ;
    this.nextPriority[idx] = priority;
  }

  computeCoverage(): CoverageMetrics {
    const { cols, rows } = this.metrics;
    // Bottom band: lowest 38% of viewport
    const bottomStart = Math.floor(rows * 0.62);
    // Mid band: 38-60% up from bottom => rows [0.40*rows, 0.62*rows)
    const midStart = Math.floor(rows * 0.4);
    const marginCols = Math.max(1, Math.floor(cols * 0.225));
    // Hero text valley: center 55% width, top 40% height
    const topValleyEnd = Math.floor(rows * 0.4);

    let botTotal = 0;
    let botNonEmpty = 0;
    let midMarginTotal = 0;
    let midMarginNonEmpty = 0;
    let valleyTotal = 0;
    let valleyNonEmpty = 0;
    let maxAvoidLum = 0;
    let avoidPlantCount = 0;

    for (let r = 0; r < rows; r++) {
      const rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c;
        const g = this.nextGlyph[idx];
        const occupied = g !== 0;

        if (r >= bottomStart) {
          botTotal++;
          if (occupied) botNonEmpty++;
        } else if (r >= midStart) {
          if (c < marginCols || c >= cols - marginCols) {
            midMarginTotal++;
            if (occupied) midMarginNonEmpty++;
          }
        }

        if (r < topValleyEnd && c >= this.valleyColStart && c < this.valleyColEnd) {
          valleyTotal++;
          if (occupied) valleyNonEmpty++;
        }

        if (this.avoidMask[idx] === 1 && occupied) {
          if (this.nextPriority[idx] < 25) avoidPlantCount++;
          const a = this.nextAlpha[idx] / ALPHA_STEPS;
          const lum = BUCKET_LUMA[this.nextBucket[idx]] * a;
          if (lum > maxAvoidLum) maxAvoidLum = lum;
        }
      }
    }

    return {
      bottomNonEmptyRatio: botTotal > 0 ? botNonEmpty / botTotal : 0,
      midMarginNonEmptyRatio:
        midMarginTotal > 0 ? midMarginNonEmpty / midMarginTotal : 0,
      heroValleyNonEmptyRatio:
        valleyTotal > 0 ? valleyNonEmpty / valleyTotal : 0,
      maxAvoidLuminance: Number(maxAvoidLum.toFixed(4)),
      avoidPlantCount,
    };
  }

  flush(ctx: CanvasRenderingContext2D, atlas: GlyphAtlas): number {
    const { cols, totalCells, cellW, cellH, dpr } = this.metrics;
    const { strideX, strideY, canvas: atlasCanvas } = atlas;

    this.bucketCounts.fill(0);
    this.clearCount = 0;

    const prevG = this.prevGlyph;
    const prevB = this.prevBucket;
    const prevA = this.prevAlpha;
    const nextG = this.nextGlyph;
    const nextB = this.nextBucket;
    const nextA = this.nextAlpha;

    for (let i = 0; i < totalCells; i++) {
      const ng = nextG[i];
      const nb = nextB[i];
      const na = nextA[i];

      if (ng === prevG[i] && nb === prevB[i] && na === prevA[i]) {
        continue;
      }

      if (prevG[i] !== 0) {
        this.clearQueue[this.clearCount++] = i;
      }

      if (ng !== 0) {
        const q = this.bucketQueues[nb];
        const count = this.bucketCounts[nb];
        q[count] = i;
        this.bucketCounts[nb] = count + 1;
      }

      prevG[i] = ng;
      prevB[i] = nb;
      prevA[i] = na;
    }

    const cw = Math.round(cellW * dpr);
    const ch = Math.round(cellH * dpr);

    for (let k = 0; k < this.clearCount; k++) {
      const idx = this.clearQueue[k];
      const col = idx % cols;
      const row = (idx / cols) | 0;
      ctx.clearRect(col * cw, row * ch, cw, ch);
    }

    let drawn = 0;
    let lastAlpha = -1;

    for (let b = 0; b < BUCKET_COUNT; b++) {
      const count = this.bucketCounts[b];
      if (count === 0) continue;

      const q = this.bucketQueues[b];
      const sy = b * strideY;

      for (let k = 0; k < count; k++) {
        const idx = q[k];
        const g = nextG[idx];
        const aQ = nextA[idx];
        if (aQ !== lastAlpha) {
          ctx.globalAlpha = aQ / ALPHA_STEPS;
          lastAlpha = aQ;
        }
        const col = idx % cols;
        const row = (idx / cols) | 0;
        ctx.drawImage(
          atlasCanvas,
          g * strideX,
          sy,
          strideX,
          strideY,
          col * cw,
          row * ch,
          cw,
          ch
        );
        drawn++;
      }
    }

    if (lastAlpha !== ALPHA_STEPS) {
      ctx.globalAlpha = 1;
    }

    return drawn + this.clearCount;
  }

  invalidate(): void {
    this.prevGlyph.fill(0);
    this.prevBucket.fill(0);
    this.prevAlpha.fill(0);
  }
}
