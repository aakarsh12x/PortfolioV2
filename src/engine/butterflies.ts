import { BUCKET, glyphId } from "./atlas";
import type { GardenLayer } from "./garden";
import type { CellGrid } from "./grid";
import { createRng, type NoiseField } from "./noise";

const MAX_BUTTERFLIES = 7;
const TRAIL_CAP = 12;

const G_DOT = glyphId(".");
const G_MIDDOT = glyphId("·");
const G_COLON = glyphId(":");
const G_PLUS = glyphId("+");
const G_SPARK = glyphId("+");

const TRAIL_GLYPHS = [G_SPARK, G_PLUS, G_MIDDOT, G_COLON, G_DOT] as const;

interface CompiledFrame {
  halfW: number; // width of right half-wing including body at col 0
  h: number;
  glyphs: Uint16Array; // right half-wing glyphs (col 0..halfW-1)
  mirrorGlyphs: Uint16Array; // mirrored glyphs for left half-wing
  buckets: Uint8Array; // wing-span gradient offset 0..4
}

/**
 * Generates high-density, shader-shaded half-wing butterfly silhouettes
 * using parametric forewing + hindwing lobes, vein ridges, and eyespot stippling,
 * mirrored cleanly across the body axis.
 */
function buildParametricPose(
  halfW: number,
  h: number,
  foldX: number // 1.0 = OPEN, 0.58 = MID, 0.22 = CLOSED
): CompiledFrame {
  const glyphs = new Uint16Array(halfW * h);
  const mirrorGlyphs = new Uint16Array(halfW * h);
  const buckets = new Uint8Array(halfW * h);

  const bodyRowMid = (h - 1) * 0.45;
  const maxSpan = Math.max(1.5, (halfW - 1) * foldX);

  for (let r = 0; r < h; r++) {
    const ny = (r - bodyRowMid) / (h * 0.5); // -1 (top) .. +1 (bottom)

    // Center thorax/abdomen along col 0
    if (Math.abs(ny) < 0.58) {
      const bodyChar = ny < -0.3 ? "o" : ny < 0.25 ? "8" : "|";
      const bid = glyphId(bodyChar);
      glyphs[r * halfW] = bid;
      mirrorGlyphs[r * halfW] = bid;
      buckets[r * halfW] = 0;
    }

    for (let c = 1; c < halfW; c++) {
      const nx = c / maxSpan; // 0..~1+
      if (nx > 1.04) continue;

      // Forewing upper lobe (ny in [-0.95, 0.12]) + hindwing lower lobe (ny in [0.02, 0.92])
      const foreY = (ny + 0.34) / 0.58;
      const foreReach = 0.95 - foreY * 0.18;
      const foreDist = Math.hypot(nx / foreReach, foreY);

      const hindY = (ny - 0.42) / 0.48;
      const hindReach = 0.74 - Math.abs(hindY) * 0.12;
      const hindDist = Math.hypot(nx / hindReach, hindY);

      const d = Math.min(foreDist, hindDist);
      if (d > 1.0) continue;

      // Scalloped outer border modulation
      const edgeRipple = Math.sin(ny * 14) * 0.05;
      const normD = d + edgeRipple;
      if (normD > 1.0) continue;

      // Membrane shading: dark translucent inner hollows, bright glowing veins & edges
      const veinAngle = Math.abs(Math.sin((ny * 2.2 - nx * 1.4) * Math.PI));
      const eyespot = Math.hypot(nx - 0.55, ny + 0.35) < 0.2;
      const isEdge = normD > 0.78;
      const isBodyJoin = nx < 0.22;

      let density = 0;
      if (isEdge) {
        density = 0.85 - (normD - 0.78) * 1.4;
      } else if (eyespot) {
        density = 0.92;
      } else if (veinAngle > 0.84 || isBodyJoin) {
        density = 0.72;
      } else {
        // Subtle inner stipple membrane (leaves negative space like the reference image)
        density = 0.22 + (1 - normD) * 0.26;
      }

      if (density < 0.18) continue;

      let ch = ".";
      if (density > 0.88) ch = "@";
      else if (density > 0.78) ch = "#";
      else if (density > 0.68) ch = "8";
      else if (density > 0.58) ch = "X";
      else if (density > 0.48) ch = "x";
      else if (density > 0.38) ch = "+";
      else if (density > 0.28) ch = ":";

      const idx = r * halfW + c;
      const gid = glyphId(ch);
      glyphs[idx] = gid;
      mirrorGlyphs[idx] = gid;
      // Bucket gradient offset 0..4 along wing span
      buckets[idx] = Math.min(4, Math.floor(nx * 4.6));
    }
  }

  return { halfW, h, glyphs, mirrorGlyphs, buckets };
}

// Large species: 19x11 cells (halfW = 10, body at col 0, wing cols 1..9 mirrored to -9..-1)
const LARGE_OPEN = buildParametricPose(10, 11, 1.0);
const LARGE_MID = buildParametricPose(10, 11, 0.56);
const LARGE_CLOSED = buildParametricPose(10, 11, 0.24);

// Small species: 11x7 cells (halfW = 6, body at col 0, wing cols 1..5 mirrored to -5..-1)
const SMALL_OPEN = buildParametricPose(6, 7, 1.0);
const SMALL_MID = buildParametricPose(6, 7, 0.56);
const SMALL_CLOSED = buildParametricPose(6, 7, 0.24);

// 4-phase loop: OPEN -> MID -> CLOSED -> MID
const LARGE_LOOP = [LARGE_OPEN, LARGE_MID, LARGE_CLOSED, LARGE_MID] as const;
const SMALL_LOOP = [SMALL_OPEN, SMALL_MID, SMALL_CLOSED, SMALL_MID] as const;

interface Butterfly {
  active: boolean;
  species: 0 | 1;
  layer: 0 | 1 | 2;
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
  orbitTimer: number;
  orbitRadius: number;
  orbitAngle: number;
  orbitDir: number;
  fleeVx: number;
  fleeVy: number;
  perchTimer: number;
  perchCooldown: number;
  perchPlantIdx: number;
  perchX: number;
  perchY: number;
  trailAccum: number;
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
    perchTimer: 0,
    perchCooldown: 3,
    perchPlantIdx: -1,
    perchX: 0,
    perchY: 0,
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
    const padX = w * 0.06;
    const minY = h * 0.14;
    const maxY = h * 0.84;
    b.p0x = b.x;
    b.p0y = b.y;
    const targetX = padX + this.rng() * (w - padX * 2);
    let targetY = minY + this.rng() * (maxY - minY);
    // Keep hero text valley (center 55% width, top 40% height) calm
    if (targetY < h * 0.42 && targetX > w * 0.22 && targetX < w * 0.78) {
      targetY = h * (0.50 + this.rng() * 0.34);
    }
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

      b.flapHz = reducedMotion
        ? 2.0
        : b.species === 0
          ? 6 + this.rng() * 3.2
          : 10 + this.rng() * 4.0;
      b.bobAmp = b.species === 0 ? 5.5 : 2.8;
      b.flapPhase = this.rng() * Math.PI * 2;
      b.wingTintOffset = i % 3;

      const slotX = ((i + 0.25 + this.rng() * 0.5) / targetCount) * viewportW;
      let slotY =
        viewportH * (0.14 + ((i * 0.31 + this.rng() * 0.25) % 0.62));
      if (slotY < viewportH * 0.42 && slotX > viewportW * 0.22 && slotX < viewportW * 0.78) {
        slotY = viewportH * (0.52 + this.rng() * 0.28);
      }
      b.x = slotX;
      b.y = slotY;
      b.heading = (this.rng() - 0.5) * Math.PI * 2;
      b.vx = Math.cos(b.heading) * b.speed;
      b.vy = Math.sin(b.heading) * b.speed;
      b.orbitTimer = 0;
      b.fleeVx = 0;
      b.fleeVy = 0;
      b.perchTimer = 0;
      b.perchCooldown = 2 + this.rng() * 6;
      b.perchPlantIdx = -1;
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
    perchingCount: number;
  } {
    let orbitingCount = 0;
    let fleeingCount = 0;
    let perchingCount = 0;
    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;
      if (b.orbitTimer > 0) orbitingCount++;
      if (Math.hypot(b.fleeVx, b.fleeVy) > 15) fleeingCount++;
      if (b.perchTimer > 0) perchingCount++;
    }
    return {
      activeCount: this.activeCount,
      orbitingCount,
      fleeingCount,
      perchingCount,
    };
  }

  update(
    dtSec: number,
    timeSec: number,
    noise: NoiseField,
    garden: GardenLayer,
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
    const margin = 80;

    if (this.attrTimer > 0) {
      this.attrTimer = Math.max(0, this.attrTimer - dtSec);
    }

    let orbitCandidateIdx = -1;
    if (!reducedMotion && pointerActive && pointerIdleMs > 600) {
      let bestDistSq = 240 * 240;
      for (let i = 0; i < this.activeCount; i++) {
        const b = this.pool[i];
        if (!b.active || b.orbitTimer < -0.5) continue;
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

    const fastFlee = !reducedMotion && pointerActive && pointerSpeed > 1200;

    for (let i = 0; i < this.activeCount; i++) {
      const b = this.pool[i];
      if (!b.active) continue;

      const sy = this.screenY(b, scrollY, h);
      const effectiveHz = b.perchTimer > 0 ? 2.4 : b.flapHz;
      b.flapPhase += dtSec * effectiveHz * Math.PI * 2;

      if (b.orbitTimer < 0) {
        b.orbitTimer = Math.min(0, b.orbitTimer + dtSec);
      }

      if (b.perchCooldown > 0) {
        b.perchCooldown = Math.max(0, b.perchCooldown - dtSec);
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
          b.orbitTimer = -2.0;
          b.perchTimer = 0;
          b.perchPlantIdx = -1;
          b.perchCooldown = 4;
        }
      }

      // Perch on a blooming flower when cooldown expires
      if (
        !reducedMotion &&
        b.perchTimer <= 0 &&
        b.perchCooldown <= 0 &&
        b.orbitTimer === 0 &&
        b.y > h * 0.45
      ) {
        if (b.perchPlantIdx < 0) {
          const target = garden.pickPerchTarget(b.x, sy);
          if (target && Math.hypot(target.x - b.x, target.y - sy) < 280) {
            b.perchPlantIdx = target.index;
            b.perchX = target.x;
            b.perchY = target.y;
          } else {
            b.perchCooldown = 3 + this.rng() * 4;
          }
        }
      }

      // Active perching & feeding on flower (3-6s)
      if (!reducedMotion && b.perchTimer > 0) {
        b.perchTimer -= dtSec;
        const pos = garden.setPerchDip(b.perchPlantIdx, b.species === 0 ? 1.2 : 0.7);
        if (pos) {
          const off = (scrollY * b.parallaxFactor) % h;
          b.x += (pos.x - b.x) * Math.min(1, dtSec * 8);
          b.y += (((pos.y + off) % h + h) % h - b.y) * Math.min(1, dtSec * 8);
          b.vx = 0;
          b.vy = 0;
        } else {
          b.perchTimer = 0;
        }
        if (b.perchTimer <= 0) {
          b.perchPlantIdx = -1;
          b.perchCooldown = 8 + this.rng() * 8;
          b.heading = -Math.PI * 0.5 + (this.rng() - 0.5) * 1.1; // lift off upward
          this.pickBezier(b, w, h);
        }
        continue;
      }

      if (i === orbitCandidateIdx && b.orbitTimer === 0) {
        b.orbitTimer = 2.2 + this.rng() * 1.6;
        b.orbitRadius = 40 + this.rng() * 30;
        b.orbitAngle = Math.atan2(sy - pointerY, b.x - pointerX);
        b.orbitDir = this.rng() < 0.5 ? 1 : -1;
        b.perchPlantIdx = -1;
      }

      let desiredAngle = b.heading;

      if (!reducedMotion && b.orbitTimer > 0) {
        b.orbitTimer -= dtSec;
        b.orbitAngle += b.orbitDir * dtSec * 2.1;
        const tx = pointerX + Math.cos(b.orbitAngle) * b.orbitRadius;
        const ty = pointerY + Math.sin(b.orbitAngle) * b.orbitRadius;
        desiredAngle = Math.atan2(ty - sy, tx - b.x);
        if (b.orbitTimer <= 0) {
          b.orbitTimer = -3.0;
          this.pickBezier(b, w, h);
        }
      } else if (!reducedMotion && this.attrTimer > 0) {
        const dx = this.attrX - b.x;
        const dy = this.attrY - sy;
        if (dx * dx + dy * dy < 320 * 320) {
          desiredAngle = Math.atan2(dy, dx);
        }
      } else if (!reducedMotion && b.perchPlantIdx >= 0) {
        const pos = garden.setPerchDip(b.perchPlantIdx, 0);
        if (!pos) {
          b.perchPlantIdx = -1;
          b.perchCooldown = 4;
        } else {
          b.perchX = pos.x;
          b.perchY = pos.y;
          const dx = b.perchX - b.x;
          const dy = b.perchY - sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 16) {
            b.perchTimer = 3.0 + this.rng() * 3.0;
          } else {
            desiredAngle = Math.atan2(dy, dx);
          }
        }
      } else {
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

      let sepX = 0;
      let sepY = 0;
      for (let j = 0; j < this.activeCount; j++) {
        if (i === j) continue;
        const other = this.pool[j];
        if (!other.active) continue;
        const dx = b.x - other.x;
        const dy = b.y - other.y;
        const dSq = dx * dx + dy * dy;
        if (dSq > 1 && dSq < 140 * 140) {
          const d = Math.sqrt(dSq);
          const push = (1 - d / 140) * 1.5;
          sepX += (dx / d) * push;
          sepY += (dy / d) * push;
        }
      }

      if (sepX !== 0 || sepY !== 0) {
        const steerX = Math.cos(desiredAngle) + sepX;
        const steerY = Math.sin(desiredAngle) + sepY;
        desiredAngle = Math.atan2(steerY, steerX);
      }

      let delta = desiredAngle - b.heading;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurn = (reducedMotion ? 0.9 : 2.6) * dtSec;
      if (delta > maxTurn) delta = maxTurn;
      else if (delta < -maxTurn) delta = -maxTurn;
      b.heading += delta;

      b.fleeVx *= Math.exp(-dtSec * 3.5);
      b.fleeVy *= Math.exp(-dtSec * 3.5);

      b.vx = Math.cos(b.heading) * b.speed + b.fleeVx;
      b.vy = Math.sin(b.heading) * b.speed + b.fleeVy;
      b.x += b.vx * dtSec;
      b.y += b.vy * dtSec;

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

      for (let t = 0; t < TRAIL_CAP; t++) {
        if (b.trailAge[t] < b.trailLife[t]) {
          b.trailAge[t] += dtSec;
        }
      }

      if (!reducedMotion) {
        b.trailAccum += dtSec;
        if (b.trailAccum >= 0.08) {
          b.trailAccum = 0;
          const idx = b.trailHead;
          b.trailHead = (b.trailHead + 1) % TRAIL_CAP;
          b.trailX[idx] = b.x;
          b.trailY[idx] = b.y + Math.sin(b.flapPhase) * b.bobAmp;
          b.trailAge[idx] = 0;
          b.trailLife[idx] = 0.6 + ((idx * 17) % 10) * 0.06;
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

      // 1. Particle trails
      if (!reducedMotion) {
        for (let t = 0; t < TRAIL_CAP; t++) {
          const age = b.trailAge[t];
          const life = b.trailLife[t];
          if (age >= life || b.trailGlyph[t] === 0) continue;
          const norm = 1 - age / life;
          const alpha = b.baseAlpha * 0.62 * norm;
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

      // 2. Dense mirrored butterfly silhouette
      const bobY = Math.sin(b.flapPhase) * b.bobAmp;
      const screenY =
        ((b.y + bobY - parallaxOffsetY) % totalH + totalH) % totalH;
      const centerCol = Math.round(b.x / cellW);

      const phaseNorm = ((b.flapPhase / (Math.PI * 2)) % 1 + 1) % 1;
      const poseIdx = Math.floor(phaseNorm * 4) & 3;
      const frame =
        b.species === 0 ? LARGE_LOOP[poseIdx] : SMALL_LOOP[poseIdx];

      const topRow = Math.round(screenY / cellH) - Math.floor(frame.h * 0.5);
      const flapLum = 0.78 + 0.22 * Math.cos(phaseNorm * Math.PI * 2);
      const alpha = Math.min(1, b.baseAlpha * flapLum);
      const priority = 30 + b.layer;

      for (let r = 0; r < frame.h; r++) {
        const row = topRow + r;
        const rowOff = r * frame.halfW;
        const bodyId = frame.glyphs[rowOff];
        if (bodyId !== 0) {
          grid.setCell(centerCol, row, bodyId, BUCKET.STEM, alpha, priority);
        }

        for (let dx = 1; dx < frame.halfW; dx++) {
          const gid = frame.glyphs[rowOff + dx];
          if (gid === 0) continue;
          const spanBucket = Math.min(
            BUCKET.WING_4,
            (frame.buckets[rowOff + dx] + b.wingTintOffset) % 5
          );
          grid.setCell(centerCol + dx, row, gid, spanBucket, alpha, priority);
          grid.setCell(
            centerCol - dx,
            row,
            frame.mirrorGlyphs[rowOff + dx],
            spanBucket,
            alpha,
            priority
          );
        }
      }
    }
  }
}
