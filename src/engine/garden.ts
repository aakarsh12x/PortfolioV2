import { BUCKET, glyphId } from "./atlas";
import type { CellGrid } from "./grid";
import { createRng, type NoiseField } from "./noise";

const G_PIPE = glyphId("|");
const G_SLASH = glyphId("/");
const G_BSLASH = glyphId("\\");
const G_PAREN_L = glyphId("(");
const G_PAREN_R = glyphId(")");
const G_TILDE = glyphId("~");
const G_CARET = glyphId("^");
const G_DOT = glyphId(".");
const G_COLON = glyphId(":");
const G_STAR = glyphId("*");
const G_FLOWER_A = glyphId("❀");
const G_FLOWER_B = glyphId("✿");
const G_FLOWER_C = glyphId("⚘");

interface Blade {
  col: number;
  height: number;
  kind: number; // 0 = grass, 1 = stem
  bucket: number;
  phase: number;
}

export class GardenLayer {
  private blades: Blade[] = [];
  private cols = 0;
  private rows = 0;
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  resize(cols: number, rows: number, density: number): void {
    this.cols = cols;
    this.rows = rows;
    this.blades.length = 0;

    const rng = createRng(this.seed ^ (cols * 73856093) ^ (rows * 19349663));
    const step = density < 0.7 ? 3 : 2;

    for (let c = 1; c < cols - 1; c += step) {
      if (rng() < 0.18) continue;
      const height = 2 + Math.floor(rng() * 5); // 2..6 cells
      const kind = rng() < 0.2 ? 1 : 0;
      const bucket =
        kind === 1
          ? BUCKET.STEM
          : rng() < 0.55
            ? BUCKET.LEAF_A
            : rng() < 0.8
              ? BUCKET.LEAF_B
              : BUCKET.LEAF_DEEP;
      this.blades.push({
        col: c,
        height,
        kind,
        bucket,
        phase: rng() * Math.PI * 2,
      });
    }
  }

  render(
    grid: CellGrid,
    noise: NoiseField,
    timeSec: number,
    reducedMotion: boolean
  ): void {
    const t = reducedMotion ? 0 : timeSec;
    const baseRow = this.rows - 1;

    for (let i = 0; i < this.blades.length; i++) {
      const b = this.blades[i];
      const gust = reducedMotion
        ? 0
        : noise.noise2D(b.col * 0.08, t * 0.45) * 0.65;
      const swayBase = reducedMotion
        ? 0
        : Math.sin(b.col * 0.14 + t * 1.45 + b.phase) * 0.45 + gust;

      for (let h = 0; h < b.height; h++) {
        const frac = (h + 1) / b.height;
        const offset = Math.round(swayBase * frac * frac * 1.5);
        const col = b.col + offset;
        const row = baseRow - h;
        if (row < 0 || col < 0 || col >= this.cols) continue;

        let g = G_PIPE;
        let bucket = b.bucket;

        if (h === b.height - 1) {
          if (b.kind === 1) {
            g = i % 3 === 0 ? G_FLOWER_A : i % 3 === 1 ? G_FLOWER_B : G_FLOWER_C;
            bucket = BUCKET.BLOOM;
          } else {
            g = offset > 0 ? G_SLASH : offset < 0 ? G_BSLASH : G_CARET;
          }
        } else if (offset > 0) {
          g = i % 2 === 0 ? G_SLASH : G_PAREN_R;
        } else if (offset < 0) {
          g = i % 2 === 0 ? G_BSLASH : G_PAREN_L;
        } else if (h === 0) {
          g = i % 5 === 0 ? G_DOT : i % 7 === 0 ? G_COLON : G_PIPE;
        } else if (h === 1 && i % 4 === 0) {
          g = G_TILDE;
        }

        const alpha = 0.45 + frac * 0.4;
        grid.setCell(col, row, g, bucket, alpha, 10);
      }

      if (b.kind === 0 && b.height >= 4 && i % 9 === 0) {
        const topRow = baseRow - b.height;
        if (topRow >= 0) {
          grid.setCell(b.col, topRow, G_STAR, BUCKET.BLOOM_BUD, 0.5, 9);
        }
      }
    }
  }
}

