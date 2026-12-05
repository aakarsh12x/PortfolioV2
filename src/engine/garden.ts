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

// Bloom density ramp: " .:-=+*#%@" -> flowers
const BLOOM_RAMP_IDS = [
  glyphId("."),
  glyphId(":"),
  glyphId("-"),
  glyphId("="),
  glyphId("+"),
  glyphId("*"),
  glyphId("#"),
  glyphId("%"),
  glyphId("@"),
  G_FLOWER_A,
];

interface GrassBlade {
  col: number;
  height: number; // 2..6
  bucket: number;
  phase: number;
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
  height: number;
  phase: number;
  nodes: FernNode[];
}

interface Flower {
  col: number;
  stemHeight: number;
  phase: number;
  species: number; // 0: ❀, 1: ✿, 2: ⚘
  bloom: number; // 0..1 spring state
  bloomVel: number;
  grow: number; // 0..1 for newly planted flowers
}

interface SideVine {
  side: -1 | 1; // -1 left, +1 right
  baseRow: number;
  length: number;
  phase: number;
  bucket: number;
}

export class GardenLayer {
  private blades: GrassBlade[] = [];
  private ferns: Fern[] = [];
  private flowers: Flower[] = [];
  private sideVines: SideVine[] = [];
  private cols = 0;
  private rows = 0;
  private viewportW = 1440;
  private seed: number;
  private gustBoost = 0;

  constructor(seed: number) {
    this.seed = seed;
  }

  private buildFernNodes(
    rng: () => number,
    depth: number,
    maxDepth: number,
    dx: number,
    dy: number,
    dirX: number,
    length: number,
    out: FernNode[]
  ): void {
    if (depth > maxDepth || length < 2) return;

    for (let s = 1; s <= length; s++) {
      const frac = s / length;
      const nx = Math.round(dx + dirX * frac * (depth === 0 ? 2.2 : 2.8));
      const ny = Math.round(dy - s);
      const glyph =
        depth === 0
          ? dirX > 0
            ? G_SLASH
            : dirX < 0
              ? G_BSLASH
              : G_PIPE
          : dirX > 0
            ? s === length
              ? G_CARET
              : G_PAREN_R
            : s === length
              ? G_CARET
              : G_PAREN_L;

      const bucket =
        depth === 0
          ? BUCKET.STEM
          : frac > 0.65
            ? BUCKET.LEAF_B
            : BUCKET.LEAF_A;

      out.push({
        dx: nx,
        dy: ny,
        glyph,
        bucket,
        frac: Math.min(1, (-ny + 1) / 9),
      });

      // Recursive frond pinnae branching
      if (depth === 0 && s >= 2 && s < length && s % 2 === 0) {
        const subLen = Math.max(2, Math.floor((length - s) * 0.65));
        this.buildFernNodes(rng, depth + 1, maxDepth, nx, ny, -1, subLen, out);
        this.buildFernNodes(rng, depth + 1, maxDepth, nx, ny, 1, subLen, out);
      } else if (depth === 1 && s % 2 === 1) {
        out.push({
          dx: nx + dirX,
          dy: ny,
          glyph: rng() < 0.5 ? G_TILDE : G_CARET,
          bucket: BUCKET.LEAF_B,
          frac: Math.min(1, (-ny + 1) / 9),
        });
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

    const rng = createRng(
      this.seed ^ (cols * 73856093) ^ (rows * 19349663)
    );

    // 1. Bottom grass blades (height 2..6 cells)
    const step = density < 0.7 ? 3 : 2;
    for (let c = 1; c < cols - 1; c += step) {
      if (rng() < 0.16) continue;
      const height = 2 + Math.floor(rng() * 5);
      const bucket =
        rng() < 0.48
          ? BUCKET.LEAF_A
          : rng() < 0.8
            ? BUCKET.LEAF_B
            : BUCKET.LEAF_DEEP;
      this.blades.push({
        col: c,
        height,
        bucket,
        phase: rng() * Math.PI * 2,
      });
    }

    // 2. Procedural recursive ferns along bottom edge
    const isMobile = this.viewportW < 768;
    const fernCount = Math.max(3, Math.floor((cols / (isMobile ? 12 : 16)) * density));
    for (let f = 0; f < fernCount; f++) {
      const baseCol = Math.max(
        4,
        Math.min(
          cols - 5,
          Math.floor(((f + 0.35 + rng() * 0.3) / fernCount) * cols)
        )
      );
      const height = isMobile
        ? 4 + Math.floor(rng() * 3)
        : 6 + Math.floor(rng() * 4);
      const lean = rng() < 0.5 ? -0.45 : 0.45;
      const nodes: FernNode[] = [];
      this.buildFernNodes(rng, 0, 1, 0, 0, lean, height, nodes);
      this.ferns.push({
        baseCol,
        baseRow: rows - 1,
        height,
        phase: rng() * Math.PI * 2,
        nodes,
      });
    }

    // 3. Bottom-edge flowers
    const flowerCount = Math.max(5, Math.floor((cols / 11) * density));
    for (let i = 0; i < flowerCount; i++) {
      const col = Math.max(
        2,
        Math.min(
          cols - 3,
          Math.floor(((i + 0.25 + rng() * 0.5) / flowerCount) * cols)
        )
      );
      this.flowers.push({
        col,
        stemHeight: 3 + Math.floor(rng() * 4),
        phase: rng() * Math.PI * 2,
        species: i % 3,
        bloom: 0,
        bloomVel: 0,
        grow: 1,
      });
    }

    // 4. Sparser side-margin vines/ferns (hidden below 900px width)
    if (this.viewportW >= 900) {
      const marginClusters = Math.max(3, Math.floor((rows / 12) * density));
      for (let i = 0; i < marginClusters; i++) {
        const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
        const baseRow = Math.max(
          8,
          Math.min(rows - 10, Math.floor(((i + 0.4) / marginClusters) * (rows - 12)) + 5)
        );
        this.sideVines.push({
          side,
          baseRow,
          length: 3 + Math.floor(rng() * 4),
          phase: rng() * Math.PI * 2,
          bucket: i % 3 === 0 ? BUCKET.LEAF_B : BUCKET.LEAF_A,
        });
      }
    }
  }

  plantFlower(normalizedX: number): void {
    if (this.cols < 4) return;
    const clamped = Math.max(0.05, Math.min(0.95, normalizedX));
    const col = Math.round(clamped * (this.cols - 1));
    this.flowers.push({
      col,
      stemHeight: 4 + (this.flowers.length % 3),
      phase: (this.flowers.length * 1.37) % (Math.PI * 2),
      species: this.flowers.length % 3,
      bloom: 1,
      bloomVel: 0.4,
      grow: 0.15,
    });
    if (this.flowers.length > 48) {
      this.flowers.shift();
    }
  }

  triggerGust(strength = 1.4): void {
    this.gustBoost = Math.min(2.6, this.gustBoost + strength);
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
          target = Math.max(0.15, 1 - dist / 120);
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
    const gustAmp = 0.65 + this.gustBoost;

    // 1. Grass blades
    for (let i = 0; i < this.blades.length; i++) {
      const b = this.blades[i];
      const gust = reducedMotion
        ? 0
        : noise.noise2D(b.col * 0.08, t * 0.45) * gustAmp;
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
        if (h === b.height - 1) {
          g = offset > 0 ? G_SLASH : offset < 0 ? G_BSLASH : G_CARET;
        } else if (offset > 0) {
          g = i % 2 === 0 ? G_SLASH : G_PAREN_R;
        } else if (offset < 0) {
          g = i % 2 === 0 ? G_BSLASH : G_PAREN_L;
        } else if (h === 0) {
          g = i % 5 === 0 ? G_DOT : i % 7 === 0 ? G_COLON : G_PIPE;
        } else if (h === 1 && i % 4 === 0) {
          g = G_TILDE;
        }

        const alpha = 0.4 + frac * 0.38;
        grid.setCell(col, row, g, b.bucket, alpha, 10);
      }
    }

    // 2. Recursive procedural ferns
    for (let f = 0; f < this.ferns.length; f++) {
      const fern = this.ferns[f];
      const gust = reducedMotion
        ? 0
        : noise.noise2D(fern.baseCol * 0.06, t * 0.4) * gustAmp;
      const sway = reducedMotion
        ? 0
        : Math.sin(fern.baseCol * 0.11 + t * 1.2 + fern.phase) * 0.4 + gust;

      // Anchor root
      grid.setCell(fern.baseCol, fern.baseRow, G_PIPE, BUCKET.STEM, 0.72, 12);

      for (let n = 0; n < fern.nodes.length; n++) {
        const node = fern.nodes[n];
        const col =
          fern.baseCol +
          node.dx +
          Math.round(sway * node.frac * node.frac * 1.8);
        const row = fern.baseRow + node.dy;
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
          continue;
        }
        const alpha = 0.48 + node.frac * 0.36;
        grid.setCell(col, row, node.glyph, node.bucket, alpha, 14);
      }
    }

    // 3. Side margin vines (>= 900px width)
    if (this.viewportW >= 900) {
      for (let v = 0; v < this.sideVines.length; v++) {
        const vine = this.sideVines[v];
        const swayY = reducedMotion
          ? 0
          : Math.round(
              Math.sin(vine.baseRow * 0.15 + t * 1.1 + vine.phase) * 0.65
            );
        for (let s = 0; s < vine.length; s++) {
          const frac = (s + 1) / vine.length;
          const col =
            vine.side < 0
              ? s
              : this.cols - 1 - s;
          const row = vine.baseRow + Math.round(s * 0.45) + swayY;
          if (row < 2 || row >= this.rows - 4) continue;
          const glyph =
            s === vine.length - 1
              ? G_STAR
              : vine.side < 0
                ? s % 2 === 0
                  ? G_BSLASH
                  : G_TILDE
                : s % 2 === 0
                  ? G_SLASH
                  : G_TILDE;
          const bucket =
            s === vine.length - 1 ? BUCKET.BLOOM_BUD : vine.bucket;
          grid.setCell(col, row, glyph, bucket, 0.35 + frac * 0.35, 11);
        }
      }
    }

    // 4. Interactive flowers with spring bloom & density ramp
    for (let i = 0; i < this.flowers.length; i++) {
      const fl = this.flowers[i];
      const activeH = Math.max(1, Math.round(fl.stemHeight * fl.grow));
      const gust = reducedMotion
        ? 0
        : noise.noise2D(fl.col * 0.09, t * 0.48) * gustAmp;
      const sway = reducedMotion
        ? 0
        : Math.sin(fl.col * 0.13 + t * 1.35 + fl.phase) * 0.45 + gust;

      let headCol = fl.col;
      let headRow = baseRow - activeH;

      for (let h = 0; h < activeH; h++) {
        const frac = (h + 1) / activeH;
        const col = fl.col + Math.round(sway * frac * frac * 1.4);
        const row = baseRow - h;
        if (row < 0 || col < 0 || col >= this.cols) continue;
        const g = h === 0 ? G_PIPE : sway > 0.25 ? G_SLASH : sway < -0.25 ? G_BSLASH : G_PIPE;
        grid.setCell(col, row, g, BUCKET.STEM, 0.55 + frac * 0.25, 15);
        if (h === activeH - 1) {
          headCol = col;
          headRow = row - 1;
        }
      }

      if (headRow < 0 || headCol < 0 || headCol >= this.cols) continue;

      const bloomClamped = Math.max(0, Math.min(1, fl.bloom));
      const baseGlyph =
        fl.species === 0
          ? G_FLOWER_A
          : fl.species === 1
            ? G_FLOWER_B
            : G_FLOWER_C;

      if (bloomClamped < 0.15) {
        grid.setCell(headCol, headRow, baseGlyph, BUCKET.BLOOM, 0.78, 18);
      } else {
        // Dense glyph ramp progression + brighter --bloom-hi
        const rampIdx = Math.min(
          BLOOM_RAMP_IDS.length - 1,
          Math.floor(bloomClamped * (BLOOM_RAMP_IDS.length - 1))
        );
        const coreGlyph =
          bloomClamped > 0.72 ? baseGlyph : BLOOM_RAMP_IDS[rampIdx];
        const alpha = Math.min(1, 0.78 + bloomClamped * 0.22);
        grid.setCell(headCol, headRow, coreGlyph, BUCKET.BLOOM_HI, alpha, 20);

        // Blooming petal halo around the flower head
        if (bloomClamped > 0.38) {
          const haloGlyph =
            bloomClamped > 0.75
              ? G_STAR
              : BLOOM_RAMP_IDS[Math.max(0, rampIdx - 3)];
          const haloAlpha = 0.45 + bloomClamped * 0.45;
          grid.setCell(headCol - 1, headRow, haloGlyph, BUCKET.BLOOM, haloAlpha, 17);
          grid.setCell(headCol + 1, headRow, haloGlyph, BUCKET.BLOOM, haloAlpha, 17);
          if (bloomClamped > 0.65) {
            grid.setCell(headCol, headRow - 1, G_CARET, BUCKET.BLOOM_HI, haloAlpha, 17);
          }
        }
      }
    }
  }
}
