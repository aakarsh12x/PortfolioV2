import { BUCKET_COUNT, type GlyphAtlas } from "./atlas";

const MAX_CELLS = 25_000;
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

export function computeGridMetrics(
  viewportW: number,
  viewportH: number,
  dpr: number
): GridMetrics {
  const w = Math.max(320, Math.floor(viewportW));
  const h = Math.max(240, Math.floor(viewportH));
  const isMobile = w < 768;

  // Fine-grained dense monospace grid (capped <= 25,000 cells)
  let cellW = isMobile ? 7 : 6;
  let cellH = isMobile ? 11 : 10;

  let cols = Math.max(24, Math.floor(w / cellW));
  let rows = Math.max(16, Math.floor(h / cellH));

  if (cols * rows > MAX_CELLS) {
    const scale = Math.sqrt((cols * rows) / MAX_CELLS);
    cellW = Math.ceil(cellW * scale);
    cellH = Math.ceil(cellH * scale);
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
    dpr: Math.min(2, Math.max(1, dpr)),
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

  // Pre-allocated dirty queues per color bucket (zero frame-loop allocations)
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

    this.bucketQueues = Array.from(
      { length: BUCKET_COUNT },
      () => new Uint32Array(n)
    );
    this.bucketCounts = new Uint32Array(BUCKET_COUNT);
    this.clearQueue = new Uint32Array(n);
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

    const alphaQ = Math.max(
      1,
      Math.min(ALPHA_STEPS, Math.round(alpha * ALPHA_STEPS))
    );
    this.nextGlyph[idx] = glyph;
    this.nextBucket[idx] = bucket & 15;
    this.nextAlpha[idx] = alphaQ;
    this.nextPriority[idx] = priority;
  }

  /**
   * Diffs prev and next buffers and redraws ONLY changed cells,
   * batched by <= 16 color buckets using atlas drawImage.
   * Returns number of dirty cells updated this frame.
   */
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

    const cw = cellW * dpr;
    const ch = cellH * dpr;

    // 1. Clear only cells whose prior glyph changed or vanished
    for (let k = 0; k < this.clearCount; k++) {
      const idx = this.clearQueue[k];
      const col = idx % cols;
      const row = (idx / cols) | 0;
      ctx.clearRect(col * cw, row * ch, cw, ch);
    }

    // 2. Blit dirty glyphs batched by color bucket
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

