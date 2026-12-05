import { BUCKET, glyphId } from "./atlas";
import type { CellGrid } from "./grid";
import { createRng, type NoiseField } from "./noise";

const MAX_BUTTERFLIES = 7;
const TRAIL_CAP = 12;

// Pre-resolved glyph IDs
const G_DOT = glyphId(".");
const G_MIDDOT = glyphId("·");
const G_SPARK = glyphId("✦");

const MIRROR_CHAR: Record<string, string> = {
  "/": "\\",
  "\\": "/",
  "(": ")",
  ")": "(",
  "{": "}",
  "}": "{",
  "<": ">",
  ">": "<",
};

function compileHalfFrame(rows: readonly string[]): {
  w: number;
  h: number;
  rightIds: Uint16Array;
  leftIds: Uint16Array;
} {
  const h = rows.length;
  const w = rows[0].length;
  const rightIds = new Uint16Array(w * h);
  const leftIds = new Uint16Array(w * h);
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = rows[r][c];
      const rid = ch === " " ? 0 : glyphId(ch);
      const mCh = MIRROR_CHAR[ch] ?? ch;
      const lid = mCh === " " ? 0 : glyphId(mCh);
      rightIds[r * w + c] = rid;
      leftIds[r * w + c] = lid;
    }
  }
  return { w, h, rightIds, leftIds };
}

// Large species: 7x4 cells (center body col dx=0, half-wing dx=0..3)
const LARGE_OPEN = compileHalfFrame(["v\\~)", "|oO)", ":*=/", " \\. "]);
const LARGE_MID = compileHalfFrame(["v/) ", "|o} ", ":*/ ", " '  "]);
const LARGE_CLOSED = compileHalfFrame(["^)  ", "|}  ", ":/  ", "    "]);

// Small species: 4x2 cells (right half dx=0..1, mirrored to left dx=-1..-2)
const SMALL_OPEN = compileHalfFrame(["\\)", "/·"]);
const SMALL_MID = compileHalfFrame(["|)", ":'"]);
const SMALL_CLOSED = compileHalfFrame(["| ", ": "]);

// 4-phase loop: OPEN -> MID -> CLOSED -> MID
const LARGE_LOOP = [LARGE_OPEN, LARGE_MID, LARGE_CLOSED, LARGE_MID] as const;
const SMALL_LOOP = [SMALL_OPEN, SMALL_MID, SMALL_CLOSED, SMALL_MID] as const;

const TRAIL_GLYPHS = [G_SPARK, G_MIDDOT, G_DOT] as const;

interface Butterfly {
  active: boolean;
  species: 0 | 1; // 0 = large (7x4), 1 = small (4x2)
  layer: 0 | 1 | 2; // 0 = far, 1 = mid, 2 = near
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  speed: number;
  flapPhase: number;
  flapHz: number;
  bobAmp: number;
  baseAlpha: number;
  parallaxFactor: number;
  wingTintOffset: number;
  // Cubic Bezier waypoint glide state
  bzT: number;
  bzDur: number;
  p0x: number;
  p0y: number;
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  p3x: number;
  p3y: number;
  // Interaction states (populated in P5, zeroed in P4)
  orbitTimer: number;
  orbitRadius: number;
  orbitAngle: number;
  orbitDir: number;
  fleeVx: number;
  fleeVy: number;
  trailAccum: number;
  // Ring buffer for <= 12 trail particles (pre-allocated)
  trailHead: number;
  trailX: Float32Array;
  trailY: Float32Array;
  trailAge: Float32Array;
  trailLife: Float32Array;
  trailGlyph: Uint16Array;
  trailBucket: Uint8Array;
}

function createEmptyButterfly(): Butterfly {
  return {
    active: false,
    species: 0,
    layer: 1,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    heading: 0,
    speed: 60,
    flapPhase: 0,
    flapHz: 8,
    bobAmp: 4,
    baseAlpha: 0.7,
    parallaxFactor: 0.25,
    wingTintOffset: 0,
    bzT: 0,
    bzDur: 5,
    p0x: 0,
    p0y: 0,
    p1x: 0,
    p1y: 0,
    p2x: 0,
    p2y: 0,
    p3x: 0,
    p3y: 0,
    orbitTimer: 0,
    orbitRadius: 55,
    orbitAngle: 0,
    orbitDir: 1,
    fleeVx: 0,
    fleeVy: 0,
    trailAccum: 0,
    trailHead: 0,
    trailX: new Float32Array(TRAIL_CAP),
    trailY: new Float32Array(TRAIL_CAP),
    trailAge: new Float32Array(TRAIL_CAP).fill(99),
    trailLife: new Float32Array(TRAIL_CAP).fill(1),
    trailGlyph: new Uint16Array(TRAIL_CAP),
    trailBucket: new Uint8Array(TRAIL_CAP),
  };
}

export class ButterflyLayer {
  private pool: Butterfly[] = Array.from({ length: MAX_BUTTERFLIES }, createEmptyButterfly);
  private viewportW = 1440;
  private viewportH = 900;
  private activeCount = 7;
  private rng: () => number;
  private seed: number;
  private attrX = 0;
  private attrY = 0;
  private attrTimer = 0;

  constructor(seed: number) {
    this.seed = seed ^ 0x9e3779b9;
    this.rng = createRng(this.seed);
  }

  private pickBezier(b: Butterfly, w: number, h: number): void {
    const padX = w * 0.08;
    const minY = h * 0.1;
    const maxY = h * 0.8;
    b.p0x = b.x;
    b.p0y = b.y;
    const targetX = padX + this.rng() * (w - padX * 2);
    const targetY = minY + this.rng() * (maxY - minY);
    const dx = targetX - b.p0x;
    const dy = targetY - b.p0y;
    const perpX = -dy * (this.rng() - 0.5) * 0.9;
    const perpY = dx * (this.rng() - 0.5) * 0.9;

    b.p1x = b.p0x + dx * 0.33 + perpX;
    b.p1y = b.p0y + dy * 0.33 + perpY;
    b.p2x = b.p0x + dx * 0.66 - perpX * 0.7;
    b.p2y = b.p0y + dy * 0.66 - perpY * 0.7;
    b.p3x = targetX;
    b.p3y = targetY;
    b.bzT = 0;
    b.bzDur = 3.5 + this.rng() * 3.5;
  }

  configure(viewportW: number, viewportH: number, reducedMotion: boolean): void {
    this.viewportW = viewportW;
    this.viewportH = viewportH;
    this.rng = createRng(this.seed ^ Math.floor(viewportW));

    const targetCount = reducedMotion
      ? 2
      : viewportW >= 1024
        ? 7
        : viewportW >= 768
          ? 5
          : 3;
    this.activeCount = targetCount;

    for (let i = 0; i < MAX_BUTTERFLIES; i++) {
      const b = this.pool[i];
      if (i >= targetCount) {
        b.active = false;
        continue;
      }

      b.active = true;
      // Distribute across 3 depth layers (far=0, mid=1, near=2)
      const layer: 0 | 1 | 2 =
        reducedMotion ? (i === 0 ? 0 : 2) : ((i % 3) as 0 | 1 | 2);
      b.layer = layer;
      b.species = layer === 2 ? 0 : layer === 0 ? 1 : i % 2 === 0 ? 0 : 1;

      if (layer === 0) {
        b.baseAlpha = 0.35;
        b.parallaxFactor = 0.1;
        b.speed = reducedMotion ? 16 : 38 + this.rng() * 14;
      } else if (layer === 1) {
        b.baseAlpha = 0.65;
        b.parallaxFactor = 0.25;
        b.speed = reducedMotion ? 20 : 54 + this.rng() * 18;
      } else {
        b.baseAlpha = 0.9;
        b.parallaxFactor = 0.4;
        b.speed = reducedMotion ? 24 : 70 + this.rng() * 20;
      }

      b.flapHz =
        reducedMotion
          ? 2.0
          : b.species === 0
            ? 6 + this.rng() * 3.2 // large: 6..9.2 Hz
            : 10 + this.rng() * 4.0; // small: 10..14 Hz
      b.bobAmp = b.species === 0 ? 5.5 : 2.8;
      b.flapPhase = this.rng() * Math.PI * 2;
      b.wingTintOffset = i % 3;

      // Distribute across viewport so they never spawn clustered
      const slotX = ((i + 0.25 + this.rng() * 0.5) / targetCount) * viewportW;
      const slotY =
        viewportH * (0.14 + ((i * 0.31 + this.rng() * 0.25) % 0.64));
      b.x = slotX;
      b.y = slotY;
      b.heading = (this.rng() - 0.5) * Math.PI * 2;
      b.vx = Math.cos(b.heading) * b.speed;
      b.vy = Math.sin(b.heading) * b.speed;
      b.orbitTimer = 0;
      b.fleeVx = 0;
      b.fleeVy = 0;
      b.trailAccum = 0;
      b.trailHead = 0;
      b.trailAge.fill(99);
      this.pickBezier(b, viewportW, viewportH);
    }
  }

  attractTap(x: number, y: number): void {
    this.attrX = x;
    this.attrY = y;
    this.attrTimer = 2.4;
  }

  applyScrollDrift(scrollVelPx: number): void {
    if (Math.abs(scrollVelPx) < 0.5) return;
    const drift = Math.max(-45, Math.min(45, scrollVelPx * 0.12));
    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;
      b.x += drift * (0.4 + b.layer * 0.3) * 0.016;
    }
  }

  private screenY(b: Butterfly, scrollY: number, h: number): number {
    const off = (scrollY * b.parallaxFactor) % h;
    return ((b.y - off) % h + h) % h;
  }

  getDebugSummary(): {
    activeCount: number;
    orbitingCount: number;
    fleeingCount: number;
  } {
    let orbitingCount = 0;
    let fleeingCount = 0;
    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;
      if (b.orbitTimer > 0) orbitingCount++;
      if (Math.hypot(b.fleeVx, b.fleeVy) > 15) fleeingCount++;
    }
    return {
      activeCount: this.activeCount,
      orbitingCount,
      fleeingCount,
    };
  }

  update(
    dtSec: number,
    timeSec: number,
    noise: NoiseField,
    scrollY: number,
    pointerX: number,
    pointerY: number,
    pointerActive: boolean,
    pointerIdleMs: number,
    pointerSpeed: number,
    reducedMotion: boolean
  ): void {
    const w = this.viewportW;
    const h = this.viewportH;
    const margin = 64;

    if (this.attrTimer > 0) {
      this.attrTimer = Math.max(0, this.attrTimer - dtSec);
    }

    // Check cursor idle orbit (>600ms) -> nearest within 240px (using visual screenY)
    let orbitCandidateIdx = -1;
    if (!reducedMotion && pointerActive && pointerIdleMs > 600) {
      let bestDistSq = 240 * 240;
      for (let i = 0; i < this.activeCount; i++) {
        const b = this.pool[i];
        if (!b.active || b.orbitTimer < -0.5) continue; // cooldown
        const sy = this.screenY(b, scrollY, h);
        const dx = pointerX - b.x;
        const dy = pointerY - sy;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          orbitCandidateIdx = i;
        }
      }
    }

    // Fast cursor flee (>1200px/s within 180px)
    const fastFlee = !reducedMotion && pointerActive && pointerSpeed > 1200;

    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;

      const sy = this.screenY(b, scrollY, h);

      // Advance wingbeat phase
      b.flapPhase += dtSec * b.flapHz * Math.PI * 2;

      if (b.orbitTimer < 0) {
        b.orbitTimer = Math.min(0, b.orbitTimer + dtSec);
      }

      if (fastFlee) {
        const dx = b.x - pointerX;
        const dy = sy - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq > 1 && distSq <= 180 * 180) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / 180;
          const impulse = 240 * falloff;
          b.fleeVx += (dx / dist) * impulse;
          b.fleeVy += (dy / dist) * impulse;
          b.orbitTimer = -2.0; // break orbit
        }
      }

      // Engage idle orbit on nearest butterfly
      if (i === orbitCandidateIdx && b.orbitTimer === 0) {
        b.orbitTimer = 2.2 + this.rng() * 1.6; // 2..4s orbit
        b.orbitRadius = 40 + this.rng() * 30; // 40..70px
        b.orbitAngle = Math.atan2(sy - pointerY, b.x - pointerX);
        b.orbitDir = this.rng() < 0.5 ? 1 : -1;
      }

      let desiredAngle = b.heading;

      if (!reducedMotion && b.orbitTimer > 0) {
        b.orbitTimer -= dtSec;
        b.orbitAngle += b.orbitDir * dtSec * 2.1;
        const tx = pointerX + Math.cos(b.orbitAngle) * b.orbitRadius;
        const ty = pointerY + Math.sin(b.orbitAngle) * b.orbitRadius;
        desiredAngle = Math.atan2(ty - sy, tx - b.x);
        if (b.orbitTimer <= 0) {
          b.orbitTimer = -3.0; // drift-off cooldown before next orbit
          this.pickBezier(b, w, h);
        }
      } else if (!reducedMotion && this.attrTimer > 0) {
        const dx = this.attrX - b.x;
        const dy = this.attrY - sy;
        if (dx * dx + dy * dy < 320 * 320) {
          desiredAngle = Math.atan2(dy, dx);
        }
      } else {
        // Cubic Bezier waypoint glide + noise-driven steering
        b.bzT += dtSec / b.bzDur;
        if (b.bzT >= 1) {
          this.pickBezier(b, w, h);
        }
        const u = Math.min(1, b.bzT);
        const inv = 1 - u;
        const bzX =
          inv * inv * inv * b.p0x +
          3 * inv * inv * u * b.p1x +
          3 * inv * u * u * b.p2x +
          u * u * u * b.p3x;
        const bzY =
          inv * inv * inv * b.p0y +
          3 * inv * inv * u * b.p1y +
          3 * inv * u * u * b.p2y +
          u * u * u * b.p3y;

        const baseAngle = Math.atan2(bzY - b.y, bzX - b.x);
        const nSteer = noise.noise3D(b.x * 0.004, b.y * 0.004, timeSec * 0.25 + i);
        desiredAngle = baseAngle + nSteer * 0.95;
      }

      // Soft separation repulsion so butterflies never cluster
      let sepX = 0;
      let sepY = 0;
      for (let j = 0; j < this.activeCount; j++) {
        if (i === j) continue;
        const other = this.pool[j];
        if (!other.active) continue;
        const dx = b.x - other.x;
        const dy = b.y - other.y;
        const dSq = dx * dx + dy * dy;
        if (dSq > 1 && dSq < 110 * 110) {
          const d = Math.sqrt(dSq);
          const push = (1 - d / 110) * 1.4;
          sepX += (dx / d) * push;
          sepY += (dy / d) * push;
        }
      }

      if (sepX !== 0 || sepY !== 0) {
        const steerX = Math.cos(desiredAngle) + sepX;
        const steerY = Math.sin(desiredAngle) + sepY;
        desiredAngle = Math.atan2(steerY, steerX);
      }

      // Max turn rate clamp
      let delta = desiredAngle - b.heading;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurn = (reducedMotion ? 0.9 : 2.6) * dtSec;
      if (delta > maxTurn) delta = maxTurn;
      else if (delta < -maxTurn) delta = -maxTurn;
      b.heading += delta;

      // Decay flee impulse smoothly
      b.fleeVx *= Math.exp(-dtSec * 3.5);
      b.fleeVy *= Math.exp(-dtSec * 3.5);

      b.vx = Math.cos(b.heading) * b.speed + b.fleeVx;
      b.vy = Math.sin(b.heading) * b.speed + b.fleeVy;
      b.x += b.vx * dtSec;
      b.y += b.vy * dtSec;

      // Soft margin wrap (only when off-screen beyond margin so never snaps on-screen)
      let wrapped = false;
      if (b.x < -margin) {
        b.x = w + margin * 0.75;
        wrapped = true;
      } else if (b.x > w + margin) {
        b.x = -margin * 0.75;
        wrapped = true;
      }
      if (b.y < -margin) {
        b.y = h + margin * 0.75;
        wrapped = true;
      } else if (b.y > h + margin) {
        b.y = -margin * 0.75;
        wrapped = true;
      }
      if (wrapped) {
        b.trailAge.fill(99);
        this.pickBezier(b, w, h);
      }

      // Update pre-allocated trail ring buffer
      for (let t = 0; t < TRAIL_CAP; t++) {
        if (b.trailAge[t] < b.trailLife[t]) {
          b.trailAge[t] += dtSec;
        }
      }

      if (!reducedMotion) {
        b.trailAccum += dtSec;
        if (b.trailAccum >= 0.085) {
          b.trailAccum = 0;
          const idx = b.trailHead;
          b.trailHead = (b.trailHead + 1) % TRAIL_CAP;
          b.trailX[idx] = b.x;
          b.trailY[idx] = b.y + Math.sin(b.flapPhase) * b.bobAmp;
          b.trailAge[idx] = 0;
          b.trailLife[idx] = 0.6 + ((idx * 17) % 10) * 0.06; // 0.6..1.2s
          b.trailGlyph[idx] = TRAIL_GLYPHS[idx % TRAIL_GLYPHS.length];
          b.trailBucket[idx] =
            idx % 3 === 0 ? BUCKET.TRAIL_TEAL : BUCKET.TRAIL_IVORY;
        }
      }
    }
  }

  render(
    grid: CellGrid,
    scrollY: number,
    reducedMotion: boolean
  ): void {
    const { cellW, cellH, rows } = grid.metrics;
    const totalH = rows * cellH;

    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;

      const parallaxOffsetY = (scrollY * b.parallaxFactor) % totalH;

      // 1. Render particle trails (omitted in reduced mode)
      if (!reducedMotion) {
        for (let t = 0; t < TRAIL_CAP; t++) {
          const age = b.trailAge[t];
          const life = b.trailLife[t];
          if (age >= life || b.trailGlyph[t] === 0) continue;
          const norm = 1 - age / life;
          const alpha = b.baseAlpha * 0.55 * norm;
          if (alpha <= 0.05) continue;

          const ty =
            ((b.trailY[t] - parallaxOffsetY) % totalH + totalH) % totalH;
          const col = Math.floor(b.trailX[t] / cellW);
          const row = Math.floor(ty / cellH);
          grid.setCell(
            col,
            row,
            b.trailGlyph[t],
            b.trailBucket[t],
            alpha,
            24 + b.layer
          );
        }
      }

      // 2. Render butterfly sprite (mirrored half-wing frames)
      const bobY = Math.sin(b.flapPhase) * b.bobAmp;
      const screenY =
        ((b.y + bobY - parallaxOffsetY) % totalH + totalH) % totalH;
      const centerCol = Math.round(b.x / cellW);
      const topRow = Math.round(screenY / cellH) - (b.species === 0 ? 1 : 0);

      // 4-phase loop: OPEN -> MID -> CLOSED -> MID
      const phaseNorm = ((b.flapPhase / (Math.PI * 2)) % 1 + 1) % 1;
      const poseIdx = Math.floor(phaseNorm * 4) & 3;

      // Luminance modulation by flap phase (brighter open, slightly dimmer closed)
      const flapLum = 0.78 + 0.22 * Math.cos(phaseNorm * Math.PI * 2);
      const alpha = Math.min(1, b.baseAlpha * flapLum);

      if (b.species === 0) {
        const frame = LARGE_LOOP[poseIdx];
        for (let r = 0; r < frame.h; r++) {
          const row = topRow + r;
          // Center body column (dx=0)
          const bodyId = frame.rightIds[r * frame.w];
          if (bodyId !== 0) {
            grid.setCell(centerCol, row, bodyId, BUCKET.STEM, alpha, 30 + b.layer);
          }
          // Half-wing mirrored horizontally (dx = 1..3 & -1..-3)
          for (let dx = 1; dx < frame.w; dx++) {
            const rid = frame.rightIds[r * frame.w + dx];
            const lid = frame.leftIds[r * frame.w + dx];
            const spanBucket = Math.min(
              BUCKET.WING_4,
              (dx + b.wingTintOffset) % 5
            );
            if (rid !== 0) {
              grid.setCell(
                centerCol + dx,
                row,
                rid,
                spanBucket,
                alpha,
                30 + b.layer
              );
            }
            if (lid !== 0) {
              grid.setCell(
                centerCol - dx,
                row,
                lid,
                spanBucket,
                alpha,
                30 + b.layer
              );
            }
          }
        }
      } else {
        // Small 4x2 butterfly: right half at dx=0..1, left mirrored at -1..-2
        const frame = SMALL_LOOP[poseIdx];
        for (let r = 0; r < frame.h; r++) {
          const row = topRow + r;
          for (let dx = 0; dx < frame.w; dx++) {
            const rid = frame.rightIds[r * frame.w + dx];
            const lid = frame.leftIds[r * frame.w + dx];
            const spanBucket = Math.min(
              BUCKET.WING_4,
              (dx * 2 + b.wingTintOffset) % 5
            );
            if (rid !== 0) {
              grid.setCell(
                centerCol + dx,
                row,
                rid,
                spanBucket,
                alpha,
                28 + b.layer
              );
            }
            if (lid !== 0) {
              grid.setCell(
                centerCol - 1 - dx,
                row,
                lid,
                spanBucket,
                alpha,
                28 + b.layer
              );
            }
          }
        }
      }
    }
  }
}

