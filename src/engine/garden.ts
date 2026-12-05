import { BUCKET, glyphId } from "./atlas";
import type { CellGrid } from "./grid";
import { createRng, type NoiseField } from "./noise";

const G_DOT = glyphId(".");
const G_COLON = glyphId(":");
const G_SEMI = glyphId(";");
const G_MINUS = glyphId("-");
const G_EQ = glyphId("=");
const G_PLUS = glyphId("+");
const G_STAR = glyphId("*");
const G_X = glyphId("x");
const G_XCAP = glyphId("X");
const G_HASH = glyphId("#");
const G_AT = glyphId("@");
const G_PIPE = glyphId("|");
const G_SLASH = glyphId("/");
const G_BSLASH = glyphId("\\");
const G_TILDE = glyphId("~");
const G_CARET = glyphId("^");
const G_MIDDOT = glyphId("·");
const G_FLOWER_A = glyphId("❀");
const G_FLOWER_B = glyphId("✿");
const G_FLOWER_C = glyphId("⚘");

// Dense shader-like density ramp
const DENSE_RAMP = [
  G_DOT,
  G_COLON,
  G_SEMI,
  G_MINUS,
  G_EQ,
  G_PLUS,
  G_STAR,
  G_X,
  G_XCAP,
  G_HASH,
  G_AT,
] as const;

interface GrassBlade {
  col: number;
  height: number; // 3..9 fine cells (~30..90px)
  bucket: number;
  phase: number;
  tipGlyph: number;
}

interface FernNode {
  dx: number;
  dy: number;
  glyph: number;
  bucket: number;
  frac: number;
}

interface Fern {
  baseCol: number;
  baseRow: number;
  phase: number;
  nodes: FernNode[];
}

interface Flower {
  col: number;
  stemHeight: number;
  phase: number;
  species: number;
  bloom: number;
  bloomVel: number;
  grow: number;
}

interface SideVine {
  side: -1 | 1;
  baseRow: number;
  length: number;
  phase: number;
  bucket: number;
}

interface Spore {
  baseX: number; // 0..1
  baseY: number; // 0..1
  phase: number;
  speed: number;
  glyph: number;
  bucket: number;
}

export class GardenLayer {
  private blades: GrassBlade[] = [];
  private ferns: Fern[] = [];
  private flowers: Flower[] = [];
  private sideVines: SideVine[] = [];
  private spores: Spore[] = [];
  private cols = 0;
  private rows = 0;
  private viewportW = 1440;
  private seed: number;
  private gustBoost = 0;

  constructor(seed: number) {
    this.seed = seed;
  }

  private buildDenseFern(
    rng: () => number,
    height: number,
    lean: number,
    out: FernNode[]
  ): void {
    // Graceful arching curved rachis + dense stippled pinnae
    for (let s = 1; s <= height; s++) {
      const frac = s / height;
      const curveX = lean * frac * frac * height * 0.65;
      const sx = Math.round(curveX);
      const sy = -s;

      out.push({
        dx: sx,
        dy: sy,
        glyph: frac > 0.7 ? G_SLASH : G_PIPE,
        bucket: frac > 0.75 ? BUCKET.LEAF_MID : BUCKET.STEM,
        frac,
      });

      if (s >= 3) {
        const span = Math.max(1, Math.round(Math.sin(frac * Math.PI) * 5.2));
        for (const side of [-1, 1]) {
          for (let k = 1; k <= span; k++) {
            const pFrac = k / span;
            const px = sx + side * k;
            const py = sy - Math.floor(k * 0.25);
            const denseIdx = Math.max(
              0,
              Math.min(
                DENSE_RAMP.length - 1,
                Math.round((1 - pFrac * 0.65) * 7 + (frac > 0.5 ? 1 : 0))
              )
            );
            const glyph =
              k === span
                ? G_DOT
                : pFrac < 0.35
                  ? G_X
                  : pFrac < 0.7
                    ? G_PLUS
                    : DENSE_RAMP[denseIdx];
            const bucket =
              pFrac > 0.65
                ? BUCKET.LEAF_B
                : pFrac > 0.3
                  ? BUCKET.LEAF_A
                  : BUCKET.LEAF_MID;

            out.push({ dx: px, dy: py, glyph, bucket, frac });
            // Fill secondary leaflet thickness for dense botanical silhouette
            if (k < span && s % 2 === 0) {
              out.push({
                dx: px,
                dy: py + 1,
                glyph: pFrac < 0.5 ? G_COLON : G_DOT,
                bucket: BUCKET.LEAF_DEEP,
                frac,
              });
            }
          }
        }
      }
    }
  }

  resize(cols: number, rows: number, viewportW: number, density: number): void {
    this.cols = cols;
    this.rows = rows;
    this.viewportW = viewportW;
    this.blades.length = 0;
    this.ferns.length = 0;
    this.flowers.length = 0;
    this.sideVines.length = 0;
    this.spores.length = 0;

    const rng = createRng(
      this.seed ^ (cols * 73856093) ^ (rows * 19349663)
    );
    const isMobile = viewportW < 768;

    // Cap vertical footprint to bottom ~16% of viewport so Hero CTA stays clear
    const maxGardenH = Math.max(7, Math.min(14, Math.floor(rows * 0.16)));

    // 1. Dense layered grass & moss carpet along bottom edge
    for (let c = 0; c < cols; c++) {
      if (rng() < 0.14) continue;
      const height = 2 + Math.floor(rng() * Math.min(7, maxGardenH * 0.55));
      const bucket =
        rng() < 0.35
          ? BUCKET.LEAF_DEEP
          : rng() < 0.72
            ? BUCKET.LEAF_A
            : BUCKET.LEAF_B;
      this.blades.push({
        col: c,
        height,
        bucket,
        phase: rng() * Math.PI * 2,
        tipGlyph: rng() < 0.5 ? G_CARET : rng() < 0.8 ? G_COLON : G_DOT,
      });
    }

    // 2. Dense procedural ferns
    const fernCount = Math.max(
      4,
      Math.floor((cols / (isMobile ? 14 : 20)) * density)
    );
    for (let f = 0; f < fernCount; f++) {
      const baseCol = Math.max(
        5,
        Math.min(
          cols - 6,
          Math.floor(((f + 0.3 + rng() * 0.4) / fernCount) * cols)
        )
      );
      const height = Math.max(
        6,
        Math.min(maxGardenH, Math.floor(maxGardenH * (0.68 + rng() * 0.32)))
      );
      const lean = rng() < 0.5 ? -0.45 : 0.45;
      const nodes: FernNode[] = [];
      this.buildDenseFern(rng, height, lean, nodes);
      this.ferns.push({
        baseCol,
        baseRow: rows - 1,
        phase: rng() * Math.PI * 2,
        nodes,
      });
    }

    // 3. Detailed shaded botanical flowers
    const flowerCount = Math.max(
      5,
      Math.floor((cols / (isMobile ? 11 : 16)) * density)
    );
    for (let i = 0; i < flowerCount; i++) {
      const col = Math.max(
        3,
        Math.min(
          cols - 4,
          Math.floor(((i + 0.25 + rng() * 0.5) / flowerCount) * cols)
        )
      );
      this.flowers.push({
        col,
        stemHeight: Math.max(
          4,
          Math.min(maxGardenH - 2, 4 + Math.floor(rng() * 6))
        ),
        phase: rng() * Math.PI * 2,
        species: i % 3,
        bloom: 0,
        bloomVel: 0,
        grow: 1,
      });
    }

    // 4. Side margin foliage clusters (>= 900px width)
    if (this.viewportW >= 900) {
      const marginClusters = Math.max(4, Math.floor((rows / 14) * density));
      for (let i = 0; i < marginClusters; i++) {
        const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
        const baseRow = Math.max(
          10,
          Math.min(rows - 14, Math.floor(((i + 0.4) / marginClusters) * (rows - 22)) + 8)
        );
        this.sideVines.push({
          side,
          baseRow,
          length: 5 + Math.floor(rng() * 5),
          phase: rng() * Math.PI * 2,
          bucket: i % 2 === 0 ? BUCKET.LEAF_A : BUCKET.LEAF_B,
        });
      }
    }

    // 5. Delicate atmospheric ambient spores (shader depth texture)
    const sporeCount = isMobile ? 14 : 32;
    for (let s = 0; s < sporeCount; s++) {
      this.spores.push({
        baseX: rng(),
        baseY: 0.12 + rng() * 0.78,
        phase: rng() * Math.PI * 2,
        speed: 0.25 + rng() * 0.5,
        glyph: s % 4 === 0 ? G_MIDDOT : s % 3 === 0 ? G_COLON : G_DOT,
        bucket: s % 5 === 0 ? BUCKET.TRAIL_TEAL : BUCKET.DIM,
      });
    }
  }

  plantFlower(normalizedX: number): void {
    if (this.cols < 6) return;
    const maxH = Math.max(5, Math.min(12, Math.floor(this.rows * 0.14)));
    const clamped = Math.max(0.05, Math.min(0.95, normalizedX));
    const col = Math.round(clamped * (this.cols - 1));
    this.flowers.push({
      col,
      stemHeight: Math.min(maxH, 5 + (this.flowers.length % 5)),
      phase: (this.flowers.length * 1.37) % (Math.PI * 2),
      species: this.flowers.length % 3,
      bloom: 1,
      bloomVel: 0.5,
      grow: 0.15,
    });
    if (this.flowers.length > 64) {
      this.flowers.shift();
    }
  }

  triggerGust(strength = 1.5): void {
    this.gustBoost = Math.min(2.8, this.gustBoost + strength);
  }

  update(
    dtSec: number,
    pointerX: number,
    pointerY: number,
    pointerActive: boolean,
    cellW: number,
    cellH: number,
    reducedMotion: boolean
  ): void {
    if (this.gustBoost > 0.001) {
      this.gustBoost *= Math.exp(-dtSec * 1.4);
    } else {
      this.gustBoost = 0;
    }

    const baseRow = this.rows - 1;
    const stiffness = 85;
    const damping = 13;

    for (let i = 0; i < this.flowers.length; i++) {
      const f = this.flowers[i];
      if (f.grow < 1) {
        f.grow = Math.min(1, f.grow + dtSec * 1.8);
      }

      let target = 0;
      if (!reducedMotion && pointerActive) {
        const fx = (f.col + 0.5) * cellW;
        const fy = (baseRow - f.stemHeight + 0.5) * cellH;
        const dx = pointerX - fx;
        const dy = pointerY - fy;
        const distSq = dx * dx + dy * dy;
        if (distSq <= 120 * 120) {
          const dist = Math.sqrt(distSq);
          target = Math.max(0.2, 1 - dist / 120);
        }
      }

      if (reducedMotion) {
        f.bloom = 0;
        f.bloomVel = 0;
      } else {
        const force = (target - f.bloom) * stiffness - f.bloomVel * damping;
        f.bloomVel += force * dtSec;
        f.bloom += f.bloomVel * dtSec;
        if (f.bloom < 0.002 && target === 0 && Math.abs(f.bloomVel) < 0.01) {
          f.bloom = 0;
          f.bloomVel = 0;
        } else if (f.bloom > 1.15) {
          f.bloom = 1.15;
        }
      }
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
    const gustAmp = 0.7 + this.gustBoost;

    // 0. Subtle atmospheric drifting spores
    if (!reducedMotion) {
      for (let i = 0; i < this.spores.length; i++) {
        const sp = this.spores[i];
        const nx =
          sp.baseX +
          noise.noise2D(sp.baseX * 3 + t * 0.08 * sp.speed, sp.phase) * 0.04;
        const ny =
          sp.baseY +
          Math.sin(t * 0.35 * sp.speed + sp.phase) * 0.025;
        const col = Math.floor(nx * this.cols);
        const row = Math.floor(ny * this.rows);
        const alpha = 0.1 + 0.08 * Math.sin(t * 1.4 + sp.phase);
        grid.setCell(col, row, sp.glyph, sp.bucket, alpha, 4);
      }
    }

    // 1. Dense grass & moss carpet
    for (let i = 0; i < this.blades.length; i++) {
      const b = this.blades[i];
      const gust = reducedMotion
        ? 0
        : noise.noise2D(b.col * 0.05, t * 0.45) * gustAmp;
      const swayBase = reducedMotion
        ? 0
        : Math.sin(b.col * 0.1 + t * 1.45 + b.phase) * 0.5 + gust;

      for (let h = 0; h < b.height; h++) {
        const frac = (h + 1) / b.height;
        const offset = Math.round(swayBase * frac * frac * 1.8);
        const col = b.col + offset;
        const row = baseRow - h;
        if (row < 0 || col < 0 || col >= this.cols) continue;

        let g = G_PIPE;
        if (h === b.height - 1) {
          g = b.tipGlyph;
        } else if (h === 0) {
          g = i % 2 === 0 ? G_HASH : G_X;
        } else if (offset > 0) {
          g = G_SLASH;
        } else if (offset < 0) {
          g = G_BSLASH;
        } else if (h === 1) {
          g = i % 3 === 0 ? G_PLUS : G_COLON;
        }

        const alpha = 0.35 + frac * 0.4;
        grid.setCell(col, row, g, b.bucket, alpha, 10);
      }
    }

    // 2. Dense stippled procedural ferns
    for (let f = 0; f < this.ferns.length; f++) {
      const fern = this.ferns[f];
      const gust = reducedMotion
        ? 0
        : noise.noise2D(fern.baseCol * 0.04, t * 0.4) * gustAmp;
      const sway = reducedMotion
        ? 0
        : Math.sin(fern.baseCol * 0.08 + t * 1.2 + fern.phase) * 0.45 + gust;

      for (let n = 0; n < fern.nodes.length; n++) {
        const node = fern.nodes[n];
        const col =
          fern.baseCol +
          node.dx +
          Math.round(sway * node.frac * node.frac * 2.2);
        const row = fern.baseRow + node.dy;
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
          continue;
        }
        const alpha = 0.45 + node.frac * 0.42;
        grid.setCell(col, row, node.glyph, node.bucket, alpha, 14);
      }
    }

    // 3. Side margin foliage (>= 900px width)
    if (this.viewportW >= 900) {
      for (let v = 0; v < this.sideVines.length; v++) {
        const vine = this.sideVines[v];
        const swayY = reducedMotion
          ? 0
          : Math.round(
              Math.sin(vine.baseRow * 0.12 + t * 1.1 + vine.phase) * 0.8
            );
        for (let s = 0; s < vine.length; s++) {
          const frac = (s + 1) / vine.length;
          const col = vine.side < 0 ? s : this.cols - 1 - s;
          const row = vine.baseRow + Math.round(s * 0.45) + swayY;
          if (row < 2 || row >= this.rows - 6) continue;
          const glyph =
            s === vine.length - 1
              ? G_STAR
              : s % 2 === 0
                ? G_X
                : G_PLUS;
          grid.setCell(col, row, glyph, vine.bucket, 0.3 + frac * 0.35, 11);
          if (s < vine.length - 1) {
            grid.setCell(col, row + 1, G_COLON, BUCKET.LEAF_DEEP, 0.25, 9);
          }
        }
      }
    }

    // 4. Shaded multi-cell flowers with spring bloom & density ramp
    for (let i = 0; i < this.flowers.length; i++) {
      const fl = this.flowers[i];
      const activeH = Math.max(2, Math.round(fl.stemHeight * fl.grow));
      const gust = reducedMotion
        ? 0
        : noise.noise2D(fl.col * 0.06, t * 0.48) * gustAmp;
      const sway = reducedMotion
        ? 0
        : Math.sin(fl.col * 0.09 + t * 1.35 + fl.phase) * 0.5 + gust;

      let headCol = fl.col;
      let headRow = baseRow - activeH;

      for (let h = 0; h < activeH; h++) {
        const frac = (h + 1) / activeH;
        const col = fl.col + Math.round(sway * frac * frac * 1.6);
        const row = baseRow - h;
        if (row < 0 || col < 0 || col >= this.cols) continue;
        const g =
          h === 0 ? G_PIPE : sway > 0.25 ? G_SLASH : sway < -0.25 ? G_BSLASH : G_PIPE;
        grid.setCell(col, row, g, BUCKET.STEM, 0.55 + frac * 0.28, 15);
        if (h === activeH - 1) {
          headCol = col;
          headRow = row - 1;
        }
      }

      if (headRow < 1 || headCol < 2 || headCol >= this.cols - 2) continue;

      const bloomClamped = Math.max(0, Math.min(1, fl.bloom));
      const coreGlyph =
        fl.species === 0
          ? G_FLOWER_A
          : fl.species === 1
            ? G_FLOWER_B
            : G_FLOWER_C;

      if (bloomClamped < 0.12) {
        // Resting shaded blossom cluster (3x2 dense bud)
        grid.setCell(headCol, headRow, coreGlyph, BUCKET.BLOOM, 0.85, 19);
        grid.setCell(headCol - 1, headRow, G_COLON, BUCKET.BLOOM_BUD, 0.6, 17);
        grid.setCell(headCol + 1, headRow, G_COLON, BUCKET.BLOOM_BUD, 0.6, 17);
        grid.setCell(headCol, headRow - 1, G_DOT, BUCKET.BLOOM_BUD, 0.48, 16);
      } else {
        // Dense shader-shaded bloom burst into --bloom-hi
        const rampIdx = Math.min(
          DENSE_RAMP.length - 1,
          Math.floor(bloomClamped * (DENSE_RAMP.length - 1))
        );
        const alpha = Math.min(1, 0.8 + bloomClamped * 0.2);
        grid.setCell(
          headCol,
          headRow,
          bloomClamped > 0.65 ? coreGlyph : DENSE_RAMP[rampIdx],
          BUCKET.BLOOM_HI,
          alpha,
          21
        );

        // Inner dense petal ring
        const innerG = bloomClamped > 0.7 ? G_AT : G_HASH;
        grid.setCell(headCol - 1, headRow, innerG, BUCKET.BLOOM_HI, alpha * 0.9, 19);
        grid.setCell(headCol + 1, headRow, innerG, BUCKET.BLOOM_HI, alpha * 0.9, 19);
        grid.setCell(headCol, headRow - 1, G_X, BUCKET.BLOOM_HI, alpha * 0.88, 19);
        grid.setCell(headCol, headRow + 1, G_PLUS, BUCKET.BLOOM, alpha * 0.78, 18);

        // Outer stippled corona
        if (bloomClamped > 0.4) {
          const outerAlpha = 0.42 + bloomClamped * 0.42;
          grid.setCell(headCol - 2, headRow, G_STAR, BUCKET.BLOOM, outerAlpha, 17);
          grid.setCell(headCol + 2, headRow, G_STAR, BUCKET.BLOOM, outerAlpha, 17);
          grid.setCell(headCol - 1, headRow - 1, G_COLON, BUCKET.BLOOM, outerAlpha, 17);
          grid.setCell(headCol + 1, headRow - 1, G_COLON, BUCKET.BLOOM, outerAlpha, 17);
          if (bloomClamped > 0.72) {
            grid.setCell(headCol, headRow - 2, G_TILDE, BUCKET.BLOOM_HI, outerAlpha, 17);
          }
        }
      }
    }
  }
}
