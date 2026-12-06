import { BUCKET, glyphId } from "./atlas";
import type { CellGrid } from "./grid";
import { createRng, type NoiseField } from "./noise";

// Pre-resolved glyph IDs (zero Map lookups in render loop)
const G_DOT = glyphId(".");
const G_COMMA = glyphId(",");
const G_COLON = glyphId(":");
const G_SEMI = glyphId(";");
const G_MINUS = glyphId("-");
const G_PLUS = glyphId("+");
const G_STAR = glyphId("*");
const G_X = glyphId("x");
const G_HASH = glyphId("#");
const G_AT = glyphId("@");
const G_PIPE = glyphId("|");
const G_SLASH = glyphId("/");
const G_BSLASH = glyphId("\\");
const G_PAREN_L = glyphId("(");
const G_PAREN_R = glyphId(")");
const G_TILDE = glyphId("~");
const G_CARET = glyphId("^");
const G_MIDDOT = glyphId("·");
const G_SPARK = glyphId("+");
const G_FLOWER_A = glyphId("*");
const G_FLOWER_B = glyphId("@");
const G_FLOWER_C = glyphId("0");
const G_V = glyphId("v");
const G_O = glyphId("O");
const G_TICK = glyphId("'");
const G_BTICK = glyphId("`");
const G_LT = glyphId("<");
const G_GT = glyphId(">");
const G_Y = glyphId("Y");
const G_W = glyphId("w");

export const enum PlantStage {
  SEED = 0,
  SPROUT = 1,
  GROWING = 2,
  BUD = 3,
  BLOOM = 4,
  WILT = 5,
  SEEDING = 6,
}

export const enum Species {
  CLOVER = 0,
  TALL_GRASS = 1,
  FERN = 2,
  DAISY = 3,
  BELLFLOWER = 4,
  POPPY = 5,
  LAVENDER = 6,
  THISTLE = 7,
  FOXGLOVE = 8,
  LUPINE = 9,
  VINE = 10,
}

export const enum Plane {
  GROUND = 0,
  BACK = 1,
  MID = 2,
  FRONT = 3,
  CANOPY = 4,
}

interface Plant {
  active: boolean;
  plane: Plane;
  species: Species;
  variant: 0 | 1 | 2;
  baseCol: number;
  baseRow: number;
  maxHeight: number;
  lean: number; // -1..1 natural curve
  phase: number;
  cycleDur: number; // 60..120s
  age: number; // 0..cycleDur
  stage: PlantStage;
  // Second-order spring bend
  bend: number;
  bendVel: number;
  // Cursor bloom & parting
  bloomSpring: number;
  bloomVel: number;
  rustleTimer: number;
  perchDip: number;
  moteCooldown: number;
  petalDropped: number;
  seedReleased: boolean;
  // Computed head coordinates for perch & heliotropism
  headCol: number;
  headRow: number;
}

interface FallingParticle {
  active: boolean;
  kind: 0 | 1 | 2; // 0=petal, 1=dandelion floater, 2=pollen mote
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  phase: number;
  glyph: number;
  bucket: number;
}

interface DewSpark {
  active: boolean;
  col: number;
  row: number;
  age: number;
  life: number;
}

interface Firefly {
  active: boolean;
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  phase: number;
  flickerPeriod: number;
  sizeClass: 0 | 1 | 2;
  x: number;
  y: number;
}

interface Dragonfly {
  active: boolean;
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  hoverTimer: number;
  phase: number;
}

export interface GardenTelemetry {
  plantCount: number;
  speciesCounts: Record<number, number>;
  heightMean: number;
  heightStdDev: number;
  heightCv: number;
  stagesPresent: number;
  gustActive: boolean;
  qualityLevel: number;
}

const MAX_PLANTS = 1100;
const MAX_FALLING = 140;
const MAX_DEW = 6;
const MAX_FIREFLIES = 56;
const MAX_DRAGONFLIES = 5;
const MAX_SCRAMBLE_TRAIL = 14;
const MAX_SCRAMBLE_WAVES = 3;
const TRAIL_LIFE_SEC = 0.55;
const WAVE_LIFE_SEC = 0.85;

function createPlant(): Plant {
  return {
    active: false,
    plane: Plane.MID,
    species: Species.TALL_GRASS,
    variant: 0,
    baseCol: 0,
    baseRow: 0,
    maxHeight: 6,
    lean: 0,
    phase: 0,
    cycleDur: 80,
    age: 0,
    stage: PlantStage.GROWING,
    bend: 0,
    bendVel: 0,
    bloomSpring: 0,
    bloomVel: 0,
    rustleTimer: 0,
    perchDip: 0,
    moteCooldown: 0,
    petalDropped: 0,
    seedReleased: false,
    headCol: 0,
    headRow: 0,
  };
}

function createFalling(): FallingParticle {
  return {
    active: false,
    kind: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    age: 0,
    life: 1,
    phase: 0,
    glyph: G_DOT,
    bucket: BUCKET.BLOOM,
  };
}

function createFirefly(): Firefly {
  return {
    active: false,
    cx: 0.5,
    cy: 0.7,
    ax: 0.08,
    ay: 0.06,
    fx: 0.4,
    fy: 0.5,
    phase: 0,
    flickerPeriod: 2.5,
    sizeClass: 0,
    x: 0,
    y: 0,
  };
}

function createDragonfly(): Dragonfly {
  return {
    active: false,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    hoverTimer: 0,
    phase: 0,
  };
}

// Pre-allocated offscreen cell cache for Ground + Back Meadow (refreshed at 20fps)
class CachedPlaneLayer {
  cols = 0;
  rows = 0;
  glyphs: Uint16Array = new Uint16Array(0);
  buckets: Uint8Array = new Uint8Array(0);
  alphas: Float32Array = new Float32Array(0);
  lastRenderMs = -999;

  resize(cols: number, rows: number): void {
    if (this.cols === cols && this.rows === rows) return;
    this.cols = cols;
    this.rows = rows;
    const n = cols * rows;
    this.glyphs = new Uint16Array(n);
    this.buckets = new Uint8Array(n);
    this.alphas = new Float32Array(n);
    this.lastRenderMs = -999;
  }

  clear(): void {
    this.glyphs.fill(0);
  }

  setCell(col: number, row: number, glyph: number, bucket: number, alpha: number): void {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows || glyph === 0) return;
    const idx = row * this.cols + col;
    this.glyphs[idx] = glyph;
    this.buckets[idx] = bucket;
    this.alphas[idx] = alpha;
  }
}

export class GardenLayer {
  private plants: Plant[] = Array.from({ length: MAX_PLANTS }, createPlant);
  private plantCount = 0;
  private falling: FallingParticle[] = Array.from({ length: MAX_FALLING }, createFalling);
  private fallingHead = 0;
  private dew: DewSpark[] = Array.from({ length: MAX_DEW }, () => ({
    active: false,
    col: 0,
    row: 0,
    age: 0,
    life: 0.4,
  }));
  private dewCooldown = 0.15;
  private fireflies: Firefly[] = Array.from({ length: MAX_FIREFLIES }, createFirefly);
  private fireflyCount = 42;
  private dragonflies: Dragonfly[] = Array.from({ length: MAX_DRAGONFLIES }, createDragonfly);
  private dragonflyCount = 4;

  private backCache = new CachedPlaneLayer();
  private mossGlyphs: Uint16Array = new Uint16Array(0);
  private mossBuckets: Uint8Array = new Uint8Array(0);
  private mossAlphas: Float32Array = new Float32Array(0);
  private backCacheDirty = true;
  private cols = 0;
  private rows = 0;
  private cellW = 6;
  private cellH = 10;
  private viewportW = 1440;
  private viewportH = 900;
  private seed: number;
  private rng: () => number;

  private introElapsed = 0;
  private scrollT = 0; // 0 = Hero (full height/anim), 1 = Scrolled down (compact turf)
  private lastCacheScrollT = -1;
  private qualityLevel = 0; // 0..5 governor step-downs
  private gustBoost = 0;

  // Gust front wave state (6..14s interval, ~2s sweep)
  private gustTimer = 4.5;
  private gustActive = false;
  private gustProgress = 0; // 0..1 across screen
  private gustDir: 1 | -1 = 1;

  // Rare pollen cloud event (60..90s)
  private pollenCloudTimer = 55;
  private pollenCloudActive = false;
  private pollenCloudX = 0;

  // Pre-allocated cursor scramble trail, click wave rings & ink-sorted glyph ramp
  private inkRamp: Uint16Array = new Uint16Array([
    G_DOT,
    G_COLON,
    G_MINUS,
    G_TILDE,
    G_PLUS,
    G_STAR,
    G_X,
    G_HASH,
    G_AT,
  ]);
  private trailX = new Float32Array(MAX_SCRAMBLE_TRAIL);
  private trailY = new Float32Array(MAX_SCRAMBLE_TRAIL);
  private trailAge = new Float32Array(MAX_SCRAMBLE_TRAIL).fill(99);
  private trailHead = 0;
  private lastTrailX = -9999;
  private lastTrailY = -9999;

  private waveX = new Float32Array(MAX_SCRAMBLE_WAVES);
  private waveY = new Float32Array(MAX_SCRAMBLE_WAVES);
  private waveAge = new Float32Array(MAX_SCRAMBLE_WAVES).fill(99);
  private waveHead = 0;

  setInkRamp(ramp: readonly number[]): void {
    if (!ramp || ramp.length === 0) return;
    const valid = ramp.filter((g) => g > 0);
    if (valid.length >= 3) {
      this.inkRamp = Uint16Array.from(valid);
    }
  }

  recordScramblePointer(x: number, y: number): void {
    if (Math.hypot(x - this.lastTrailX, y - this.lastTrailY) < 14) return;
    this.lastTrailX = x;
    this.lastTrailY = y;
    const i = this.trailHead;
    this.trailHead = (this.trailHead + 1) % MAX_SCRAMBLE_TRAIL;
    this.trailX[i] = x;
    this.trailY[i] = y;
    this.trailAge[i] = 0;
  }

  constructor(seed: number) {
    this.seed = seed;
    this.rng = createRng(seed);
  }

  private logNormal(mu: number, sigma: number): number {
    // Box-Muller transform for log-normal height variation
    const u1 = Math.max(1e-6, this.rng());
    const u2 = this.rng();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.exp(mu + sigma * z);
  }

  private stageFromProgress(p: number): PlantStage {
    if (p < 0.06) return PlantStage.SEED;
    if (p < 0.15) return PlantStage.SPROUT;
    if (p < 0.42) return PlantStage.GROWING;
    if (p < 0.56) return PlantStage.BUD;
    if (p < 0.80) return PlantStage.BLOOM;
    if (p < 0.92) return PlantStage.WILT;
    return PlantStage.SEEDING;
  }

  private spawnParticle(
    kind: 0 | 1 | 2,
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    glyph: number,
    bucket: number
  ): void {
    const p = this.falling[this.fallingHead];
    this.fallingHead = (this.fallingHead + 1) % MAX_FALLING;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.age = 0;
    p.life = life;
    p.phase = this.rng() * Math.PI * 2;
    p.glyph = glyph;
    p.bucket = bucket;
  }

  resize(
    cols: number,
    rows: number,
    cellW: number,
    cellH: number,
    viewportW: number,
    viewportH: number,
    density: number
  ): void {
    this.cols = cols;
    this.rows = rows;
    this.cellW = cellW;
    this.cellH = cellH;
    this.viewportW = viewportW;
    this.viewportH = viewportH;
    this.backCache.resize(cols, rows);
    this.rng = createRng(this.seed ^ (cols * 73856093) ^ (rows * 19349663));

    const targetTotal =
      viewportW >= 1024
        ? Math.round(960 * Math.min(1.15, density))
        : viewportW >= 768
          ? 500
          : 300;
    this.plantCount = Math.min(MAX_PLANTS, Math.max(180, targetTotal));

    // Clear pool
    for (let i = 0; i < MAX_PLANTS; i++) this.plants[i].active = false;

    const bottomBandStart = Math.floor(rows * 0.62); // lowest 38%
    const marginCols = Math.max(6, Math.floor(cols * 0.22));
    // V7 Hero Garden Valley: left 55% width in top 78% keeps plant height <= 14% viewport, no canopy
    const valleyEndCol = Math.floor(cols * 0.55);
    const leftMaxH = Math.max(1, Math.floor(rows * 0.14));
    const leftFloorStart = Math.floor(rows * 0.86);

    // Build 8 species clusters across the meadow
    const clusterCount = 8;
    const clusters: { col: number; row: number; radius: number; species: Species }[] = [];
    const clusterSpecies: Species[] = [
      Species.FERN,
      Species.DAISY,
      Species.BELLFLOWER,
      Species.POPPY,
      Species.LAVENDER,
      Species.THISTLE,
      Species.TALL_GRASS,
      Species.CLOVER,
    ];
    for (let k = 0; k < clusterCount; k++) {
      clusters.push({
        col: Math.floor(((k + 0.15 + this.rng() * 0.7) / clusterCount) * cols),
        row: bottomBandStart + Math.floor(this.rng() * (rows - bottomBandStart)),
        radius: cols * (0.08 + this.rng() * 0.12),
        species: clusterSpecies[k % clusterSpecies.length],
      });
    }

    // Allocate counts across 5 planes:
    // Ground ~29%, Back ~25%, Mid ~28%, Front Giants ~14%, Canopy ~4%
    const nGround = Math.floor(this.plantCount * 0.29);
    const nBack = Math.floor(this.plantCount * 0.25);
    const nMid = Math.floor(this.plantCount * 0.28);
    const nFront = Math.floor(this.plantCount * 0.14);
    const nCanopy = Math.max(4, this.plantCount - nGround - nBack - nMid - nFront);

    let idx = 0;

    // 1. Plane 0: Ground carpet (moss/clover/tiny ferns across bottom band)
    for (let i = 0; i < nGround && idx < MAX_PLANTS; i++, idx++) {
      const p = this.plants[idx];
      p.active = true;
      p.plane = Plane.GROUND;
      p.species = i % 5 === 0 ? Species.FERN : Species.CLOVER;
      p.variant = (i % 3) as 0 | 1 | 2;
      p.baseCol = Math.floor(((i + this.rng() * 0.9) / nGround) * cols);
      // Root across lowest 34% band (overlapping meadow carpet)
      p.baseRow = Math.min(
        rows - 1,
        bottomBandStart + 2 + Math.floor(Math.pow(this.rng(), 0.7) * (rows - bottomBandStart - 2))
      );
      p.maxHeight = Math.max(1, Math.min(3, Math.round(this.logNormal(0.55, 0.55))));
      if (p.baseCol < valleyEndCol) {
        p.baseRow = Math.min(
          rows - 1,
          leftFloorStart + Math.floor(this.rng() * Math.max(1, rows - leftFloorStart))
        );
        p.maxHeight = Math.min(p.maxHeight, leftMaxH);
      }
      p.lean = (this.rng() - 0.5) * 0.6;
      p.phase = this.rng() * Math.PI * 2;
      p.cycleDur = 75 + this.rng() * 45;
      p.age = this.rng() * p.cycleDur;
      p.stage = this.stageFromProgress(p.age / p.cycleDur);
      p.bend = 0;
      p.bendVel = 0;
      p.bloomSpring = 0;
      p.bloomVel = 0;
      p.perchDip = 0;
      p.rustleTimer = 0;
      p.moteCooldown = this.rng() * 5;
      p.petalDropped = 0;
      p.seedReleased = false;
    }

    // 2. Plane 1: Back meadow (dense grass + small flowers, 4-10 cells)
    for (let i = 0; i < nBack && idx < MAX_PLANTS; i++, idx++) {
      const p = this.plants[idx];
      p.active = true;
      p.plane = Plane.BACK;
      const useCluster = this.rng() < 0.55;
      const cl = clusters[i % clusters.length];
      p.baseCol = useCluster
        ? Math.max(1, Math.min(cols - 2, Math.round(cl.col + (this.rng() - 0.5) * 2 * cl.radius)))
        : Math.floor(this.rng() * cols);
      p.baseRow = Math.min(
        rows - 1,
        Math.floor(rows * 0.72) + Math.floor(this.rng() * Math.max(2, rows - Math.floor(rows * 0.72)))
      );
      p.species =
        i % 7 === 0
          ? Species.DAISY
          : i % 9 === 0
            ? Species.LAVENDER
            : i % 4 === 0
              ? Species.FERN
              : Species.TALL_GRASS;
      p.variant = (i % 3) as 0 | 1 | 2;
      p.maxHeight = Math.max(4, Math.min(9, Math.round(this.logNormal(1.7, 0.42))));
      if (p.baseCol < valleyEndCol) {
        p.baseRow = Math.min(
          rows - 1,
          leftFloorStart + Math.floor(this.rng() * Math.max(1, rows - leftFloorStart))
        );
        p.maxHeight = Math.min(p.maxHeight, leftMaxH);
      }
      p.lean = (this.rng() - 0.5) * 0.75;
      p.phase = this.rng() * Math.PI * 2;
      p.cycleDur = 60 + this.rng() * 60;
      p.age = this.rng() * p.cycleDur;
      p.stage = this.stageFromProgress(p.age / p.cycleDur);
      p.bend = 0;
      p.bendVel = 0;
      p.bloomSpring = 0;
      p.bloomVel = 0;
      p.perchDip = 0;
      p.rustleTimer = 0;
      p.moteCooldown = this.rng() * 4;
      p.petalDropped = 0;
      p.seedReleased = false;
    }

    // 3. Plane 2: Mid garden (ferns, daisies, bellflowers, poppies, lavender, thistle, 8-18 cells)
    const midSpeciesPool: Species[] = [
      Species.FERN,
      Species.DAISY,
      Species.BELLFLOWER,
      Species.POPPY,
      Species.LAVENDER,
      Species.THISTLE,
      Species.TALL_GRASS,
    ];
    for (let i = 0; i < nMid && idx < MAX_PLANTS; i++, idx++) {
      const p = this.plants[idx];
      p.active = true;
      p.plane = Plane.MID;
      const cl = clusters[Math.floor(this.rng() * clusters.length)];
      if (this.rng() < 0.65) {
        p.baseCol = Math.max(2, Math.min(cols - 3, Math.round(cl.col + (this.rng() - 0.5) * 2 * cl.radius)));
        p.species = cl.species === Species.CLOVER ? Species.DAISY : cl.species;
      } else {
        p.baseCol = 2 + Math.floor(this.rng() * Math.max(1, cols - 4));
        p.species = midSpeciesPool[i % midSpeciesPool.length];
      }
      // Mid plants root mostly in lower 28%, with lush margin clusters gently reaching bottom-mid
      const inMargin = p.baseCol < marginCols || p.baseCol >= cols - marginCols;
      const minR = inMargin ? bottomBandStart : Math.floor(rows * 0.72);
      p.baseRow = Math.min(
        rows - 1,
        minR + Math.floor(Math.pow(this.rng(), inMargin ? 0.85 : 0.6) * Math.max(2, rows - minR))
      );
      p.variant = (i % 3) as 0 | 1 | 2;
      p.maxHeight = Math.max(7, Math.min(16, Math.round(this.logNormal(2.15, 0.45))));
      if (p.baseCol < valleyEndCol) {
        p.baseRow = Math.min(
          rows - 1,
          leftFloorStart + Math.floor(this.rng() * Math.max(1, rows - leftFloorStart))
        );
        p.maxHeight = Math.min(p.maxHeight, leftMaxH);
      }
      p.lean = (this.rng() - 0.5) * 0.9;
      p.phase = this.rng() * Math.PI * 2;
      p.cycleDur = 60 + this.rng() * 60;
      p.age = this.rng() * p.cycleDur;
      p.stage = this.stageFromProgress(p.age / p.cycleDur);
      p.bend = 0;
      p.bendVel = 0;
      p.bloomSpring = 0;
      p.bloomVel = 0;
      p.perchDip = 0;
      p.rustleTimer = 0;
      p.moteCooldown = this.rng() * 4;
      p.petalDropped = 0;
      p.seedReleased = false;
    }

    // 4. Plane 3: Foreground giants (right margin keeps full height; left margin <= 14% valley cap)
    const giantMinH = Math.max(10, Math.round(rows * 0.18));
    const giantMaxH = Math.max(16, Math.round(rows * 0.34));
    const giantSpecies: Species[] = [
      Species.FOXGLOVE,
      Species.LUPINE,
      Species.FERN,
      Species.THISTLE,
    ];
    for (let i = 0; i < nFront && idx < MAX_PLANTS; i++, idx++) {
      const p = this.plants[idx];
      p.active = true;
      p.plane = Plane.FRONT;
      const isRight = i % 4 !== 0;
      p.baseCol = isRight
        ? Math.min(cols - 3, cols - 1 - Math.floor(this.rng() * (cols - valleyEndCol)))
        : Math.max(2, Math.floor(this.rng() * marginCols));
      p.species = giantSpecies[i % giantSpecies.length];
      p.variant = (i % 3) as 0 | 1 | 2;
      if (p.baseCol >= valleyEndCol) {
        p.baseRow = rows - 1 - Math.floor(this.rng() * Math.max(14, Math.floor(rows * 0.16)));
        const h = Math.round(this.logNormal(Math.log((giantMinH + giantMaxH) * 0.62), 0.35));
        p.maxHeight = Math.max(giantMinH, Math.min(giantMaxH, h));
        p.lean = -0.25 - this.rng() * 0.4;
      } else {
        p.baseRow = rows - 1 - Math.floor(this.rng() * Math.max(1, rows - leftFloorStart));
        p.maxHeight = Math.max(4, Math.min(leftMaxH, Math.round(leftMaxH * (0.65 + this.rng() * 0.35))));
        p.lean = 0.2 + this.rng() * 0.35;
      }
      p.phase = this.rng() * Math.PI * 2;
      p.cycleDur = 70 + this.rng() * 50;
      p.age = this.rng() * p.cycleDur;
      p.stage = this.stageFromProgress(p.age / p.cycleDur);
      p.bend = 0;
      p.bendVel = 0;
      p.bloomSpring = 0;
      p.bloomVel = 0;
      p.perchDip = 0;
      p.rustleTimer = 0;
      p.moteCooldown = this.rng() * 4;
      p.petalDropped = 0;
      p.seedReleased = false;
    }

    // 5. Plane 4: Canopy (sparse, airy upper-right hanging tendrils — zero canopy in left 55% Hero valley)
    for (let i = 0; i < nCanopy && idx < MAX_PLANTS; i++, idx++) {
      const p = this.plants[idx];
      p.active = true;
      p.plane = Plane.CANOPY;
      p.species = Species.VINE;
      p.variant = (i % 3) as 0 | 1 | 2;
      const rightSpan = Math.max(4, cols - valleyEndCol - 3);
      const tPos = (i + 0.2 + this.rng() * 0.6) / Math.max(1, nCanopy);
      p.baseCol = Math.min(cols - 2, valleyEndCol + 3 + Math.floor(tPos * rightSpan));
      p.maxHeight = 4 + Math.floor((0.35 + 0.65 * tPos) * (2 + this.rng() * 4));
      p.baseRow = 0;
      p.lean = (this.rng() - 0.5) * 0.45;
      p.phase = this.rng() * Math.PI * 2;
      p.cycleDur = 80 + this.rng() * 40;
      p.age = this.rng() * p.cycleDur;
      p.stage = this.stageFromProgress(p.age / p.cycleDur);
      p.bend = 0;
      p.bendVel = 0;
      p.bloomSpring = 0;
      p.bloomVel = 0;
      p.perchDip = 0;
      p.rustleTimer = 0;
      p.moteCooldown = 0;
      p.petalDropped = 0;
      p.seedReleased = false;
    }

    // Initialize residents: 30-60 fireflies + 3-5 dragonflies
    this.fireflyCount =
      viewportW >= 1024 ? 46 : viewportW >= 768 ? 34 : 24;
    for (let i = 0; i < MAX_FIREFLIES; i++) {
      const f = this.fireflies[i];
      f.active = i < this.fireflyCount;
      if (!f.active) continue;
      f.cx = 0.04 + this.rng() * 0.92;
      f.cy = 0.56 + this.rng() * 0.38;
      if (f.cx > 0.24 && f.cx < 0.76 && f.cy < 0.68) {
        f.cy = 0.72 + this.rng() * 0.22;
      }
      f.ax = 0.03 + this.rng() * 0.07;
      f.ay = 0.02 + this.rng() * 0.05;
      f.fx = 0.25 + this.rng() * 0.45;
      f.fy = 0.3 + this.rng() * 0.5;
      f.phase = this.rng() * Math.PI * 2;
      f.flickerPeriod = 1.5 + this.rng() * 2.5;
      f.sizeClass = (i % 3) as 0 | 1 | 2;
      f.x = f.cx * viewportW;
      f.y = f.cy * viewportH;
    }

    this.dragonflyCount = viewportW >= 768 ? 4 : 3;
    for (let i = 0; i < MAX_DRAGONFLIES; i++) {
      const d = this.dragonflies[i];
      d.active = i < this.dragonflyCount;
      if (!d.active) continue;
      d.x = viewportW * (0.12 + this.rng() * 0.76);
      d.y = viewportH * (0.65 + this.rng() * 0.25);
      d.tx = d.x;
      d.ty = d.y;
      d.vx = 0;
      d.vy = 0;
      d.hoverTimer = 0.8 + this.rng() * 1.5;
      d.phase = this.rng() * Math.PI * 2;
    }

    // Pre-compute static ground moss/turf carpet into typed buffers (zero per-frame noise)
    const nCells = cols * rows;
    this.mossGlyphs = new Uint16Array(nCells);
    this.mossBuckets = new Uint8Array(nCells);
    this.mossAlphas = new Float32Array(nCells);
    const groundStart = Math.floor(rows * 0.72);
    const mossGlyphPool = [G_DOT, G_COMMA, G_COLON, G_SEMI, G_TICK, G_BTICK, G_TILDE];
    for (let r = groundStart; r < rows; r++) {
      const depthFrac = (r - groundStart) / Math.max(1, rows - groundStart);
      // Dense wild meadow moss floor (confined to bottom 14% on left 55% valley)
      const keepProb = 0.42 + depthFrac * 0.46;
      const rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        if (c < valleyEndCol && r < leftFloorStart) continue;
        if (this.rng() < keepProb) {
          this.mossGlyphs[rowOff + c] = mossGlyphPool[(c * 7 + r * 13) % mossGlyphPool.length];
          this.mossBuckets[rowOff + c] = this.rng() < 0.35 ? BUCKET.LEAF_A : BUCKET.LEAF_DEEP;
          this.mossAlphas[rowOff + c] = 0.25 + depthFrac * 0.15;
        }
      }
    }

    this.backCache.lastRenderMs = -999;
    this.backCacheDirty = true;
  }

  setQualityLevel(level: number): void {
    this.qualityLevel = Math.max(0, Math.min(5, level));
  }

  getQualityLevel(): number {
    return this.qualityLevel;
  }

  plantFlower(normalizedX: number): void {
    if (this.cols < 6) return;
    // Reuse oldest ground/mid slot or append
    let targetIdx = this.plantCount < MAX_PLANTS ? this.plantCount++ : 0;
    if (targetIdx === 0) {
      for (let i = 0; i < this.plantCount; i++) {
        if (this.plants[i].plane === Plane.MID) {
          targetIdx = i;
          break;
        }
      }
    }
    const p = this.plants[targetIdx];
    const clamped = Math.max(0.05, Math.min(0.95, normalizedX));
    p.active = true;
    p.plane = Plane.MID;
    p.species = [Species.POPPY, Species.DAISY, Species.BELLFLOWER][targetIdx % 3];
    p.variant = (targetIdx % 3) as 0 | 1 | 2;
    p.baseCol = Math.round(clamped * (this.cols - 1));
    p.baseRow = this.rows - 1;
    p.maxHeight = 10 + (targetIdx % 6);
    p.lean = ((targetIdx % 5) - 2) * 0.15;
    p.phase = targetIdx * 1.1;
    p.cycleDur = 85;
    p.age = p.cycleDur * 0.62; // pop directly in bloom
    p.stage = PlantStage.BLOOM;
    p.bloomSpring = 1;
    p.bloomVel = 0.8;
    p.bend = 0;
    p.bendVel = 0;
    p.perchDip = 0;
    p.petalDropped = 0;
    p.seedReleased = false;
  }

  triggerGust(strength = 1.6): void {
    this.gustBoost = Math.min(3.0, this.gustBoost + strength);
    this.gustActive = true;
    this.gustProgress = 0;
    this.gustDir = this.rng() < 0.5 ? 1 : -1;
  }

  triggerPulse(x: number, y: number): void {
    const wIdx = this.waveHead;
    this.waveHead = (this.waveHead + 1) % MAX_SCRAMBLE_WAVES;
    this.waveX[wIdx] = x;
    this.waveY[wIdx] = y;
    this.waveAge[wIdx] = 0;

    const rSq = 220 * 220;
    for (let i = 0; i < this.plantCount; i++) {
      const p = this.plants[i];
      if (!p.active || p.plane === Plane.GROUND || p.plane === Plane.CANOPY) continue;
      const hx = (p.headCol + 0.5) * this.cellW;
      const hy = (p.headRow + 0.5) * this.cellH;
      const dx = hx - x;
      const dy = hy - y;
      if (dx * dx + dy * dy <= rSq) {
        p.bloomSpring = 1.15;
        p.bloomVel = 1.4;
        p.rustleTimer = 0.18;
        if (p.species >= Species.DAISY && p.species <= Species.LUPINE) {
          this.spawnParticle(
            0,
            hx,
            hy,
            (this.rng() - 0.5) * 90,
            -35 - this.rng() * 45,
            1.4 + this.rng() * 1.0,
            this.rng() < 0.5 ? G_DOT : G_TILDE,
            BUCKET.BLOOM_HI
          );
        }
      }
    }
  }

  pickPerchTarget(
    prefX: number,
    prefY: number
  ): { index: number; x: number; y: number } | null {
    let bestIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < this.plantCount; i++) {
      const p = this.plants[i];
      if (
        !p.active ||
        (p.plane !== Plane.MID && p.plane !== Plane.FRONT) ||
        p.stage !== PlantStage.BLOOM ||
        p.species === Species.TALL_GRASS ||
        p.species === Species.FERN
      ) {
        continue;
      }
      const hx = (p.headCol + 0.5) * this.cellW;
      const hy = (p.headRow + 0.5) * this.cellH;
      if (hy > this.viewportH * 0.94 || hy < this.viewportH * 0.45) continue;
      const d = Math.hypot(hx - prefX, hy - prefY);
      if (d < bestScore) {
        bestScore = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return null;
    const chosen = this.plants[bestIdx];
    return {
      index: bestIdx,
      x: (chosen.headCol + 0.5) * this.cellW,
      y: (chosen.headRow + 0.5) * this.cellH,
    };
  }

  setPerchDip(plantIndex: number, dip: number): { x: number; y: number } | null {
    if (plantIndex < 0 || plantIndex >= this.plantCount) return null;
    const p = this.plants[plantIndex];
    if (!p.active || p.stage !== PlantStage.BLOOM) return null;
    p.perchDip = Math.max(p.perchDip, dip);
    return {
      x: (p.headCol + 0.5) * this.cellW,
      y: (p.headRow + 0.5) * this.cellH,
    };
  }

  private globalWind(col: number, timeSec: number): number {
    const xNorm = col * 0.025;
    const base = 0.35;
    const w1 = Math.sin(xNorm * 1.4 - timeSec * 1.05) * 0.48;
    const w2 = Math.sin(xNorm * 2.9 + timeSec * 0.62) * 0.25;
    let gustWave = 0;
    if (this.gustActive) {
      const frontCol =
        (this.gustDir > 0 ? this.gustProgress : 1 - this.gustProgress) *
        this.cols;
      const dist = (col - frontCol) / Math.max(12, this.cols * 0.14);
      gustWave = Math.exp(-dist * dist) * 1.85 * this.gustDir;
    }
    return base + w1 + w2 + gustWave + this.gustBoost * 0.6;
  }

  private gustGlowBoost(col: number): number {
    if (!this.gustActive) return 0;
    const frontCol =
      (this.gustDir > 0 ? this.gustProgress : 1 - this.gustProgress) * this.cols;
    const dist = (col - frontCol) / Math.max(10, this.cols * 0.1);
    return Math.exp(-dist * dist) * 0.16;
  }

  update(
    dtSec: number,
    timeSec: number,
    noise: NoiseField,
    pointerX: number,
    pointerY: number,
    pointerVx: number,
    pointerVy: number,
    pointerActive: boolean,
    reducedMotion: boolean,
    scrollFactor = 0
  ): void {
    this.introElapsed = Math.min(4.0, this.introElapsed + dtSec);
    this.scrollT = Math.max(0, Math.min(1, scrollFactor));
    if (Math.abs(this.scrollT - this.lastCacheScrollT) > 0.03) {
      this.lastCacheScrollT = this.scrollT;
      this.backCacheDirty = true;
    }
    if (this.gustBoost > 0.001) {
      this.gustBoost *= Math.exp(-dtSec * 1.5);
    } else {
      this.gustBoost = 0;
    }

    // Advance cursor scramble trail & expanding click ring waves
    for (let i = 0; i < MAX_SCRAMBLE_TRAIL; i++) {
      if (this.trailAge[i] < TRAIL_LIFE_SEC) {
        this.trailAge[i] += dtSec;
      }
    }
    for (let i = 0; i < MAX_SCRAMBLE_WAVES; i++) {
      if (this.waveAge[i] < WAVE_LIFE_SEC) {
        this.waveAge[i] += dtSec;
      }
    }

    // Gust front scheduler (every 6..14s, 2s travel across screen)
    if (!reducedMotion) {
      if (this.gustActive) {
        this.gustProgress += dtSec / 2.0;
        if (this.gustProgress >= 1.15) {
          this.gustActive = false;
          this.gustTimer = 6 + this.rng() * 8;
        }
      } else {
        this.gustTimer -= dtSec;
        if (this.gustTimer <= 0) {
          this.gustActive = true;
          this.gustProgress = -0.1;
          this.gustDir = this.rng() < 0.5 ? 1 : -1;
        }
      }

      // Rare pollen cloud scheduler (once per 60..90s)
      if (this.pollenCloudActive) {
        this.pollenCloudX += dtSec * 140;
        if (this.rng() < 0.45) {
          this.spawnParticle(
            2,
            this.pollenCloudX + (this.rng() - 0.5) * 80,
            this.viewportH * (0.64 + this.rng() * 0.3),
            55 + this.rng() * 35,
            (this.rng() - 0.5) * 20,
            2.2,
            this.rng() < 0.5 ? G_MIDDOT : G_DOT,
            BUCKET.BLOOM_HI
          );
        }
        if (this.pollenCloudX > this.viewportW + 120) {
          this.pollenCloudActive = false;
          this.pollenCloudTimer = 60 + this.rng() * 30;
        }
      } else {
        this.pollenCloudTimer -= dtSec;
        if (this.pollenCloudTimer <= 0) {
          this.pollenCloudActive = true;
          this.pollenCloudX = -80;
        }
      }
    }

    const pointerSpeed = Math.hypot(pointerVx, pointerVy);
    const pointerMoving = pointerActive && pointerSpeed > 80;

    // Emit 2-4 spore motes per fast sweep through foliage
    if (!reducedMotion && pointerMoving && pointerY > this.viewportH * 0.55 && this.rng() < 0.35) {
      const count = 2 + Math.floor(this.rng() * 2);
      for (let m = 0; m < count; m++) {
        this.spawnParticle(
          2,
          pointerX + (this.rng() - 0.5) * 24,
          pointerY + (this.rng() - 0.5) * 20,
          pointerVx * 0.18 + (this.rng() - 0.5) * 35,
          -20 - this.rng() * 35,
          0.9 + this.rng() * 0.7,
          this.rng() < 0.5 ? G_MIDDOT : G_DOT,
          BUCKET.TRAIL_TEAL
        );
      }
    }

    // Update all plants: lifecycle + second-order spring bend + cursor parting/bloom
    const stiffness = 70;
    const damping = 10.5;
    const bloomStiff = 90;
    const bloomDamp = 13;

    for (let i = 0; i < this.plantCount; i++) {
      const p = this.plants[i];
      if (!p.active) continue;

      if (!reducedMotion) {
        p.age += dtSec;
        if (p.age >= p.cycleDur) {
          // Respawn nearby when cycle finishes
          p.age -= p.cycleDur;
          p.petalDropped = 0;
          p.seedReleased = false;
          if (p.plane === Plane.MID) {
            p.baseCol = Math.max(
              2,
              Math.min(this.cols - 3, p.baseCol + Math.round((this.rng() - 0.5) * 8))
            );
          }
        }
        const prevStage = p.stage;
        p.stage = this.stageFromProgress(p.age / p.cycleDur);
        if (p.stage !== prevStage && (p.plane === Plane.GROUND || p.plane === Plane.BACK)) {
          this.backCacheDirty = true;
        }
      }

      p.perchDip *= Math.exp(-dtSec * 6);
      if (p.rustleTimer > 0) p.rustleTimer = Math.max(0, p.rustleTimer - dtSec);

      // Update spring bend & interactive forces for dynamic planes (Mid, Front, Canopy)
      if (!reducedMotion && (p.plane === Plane.MID || p.plane === Plane.FRONT || p.plane === Plane.CANOPY)) {
        const wSample =
          p.plane === Plane.CANOPY
            ? -this.globalWind(p.baseCol, timeSec - 0.45) // canopy opposes & trails ground wind
            : this.globalWind(p.baseCol, timeSec) +
            noise.noise2D(p.baseCol * 0.06, timeSec * 0.45) * 0.55;

        let targetBend = wSample * (p.maxHeight * p.maxHeight) * 0.016;
        if (p.plane === Plane.CANOPY) targetBend *= 0.65;

        // Cursor parting within 90px
        let bloomTarget = 0;
        if (pointerActive) {
          const hx = (p.headCol + 0.5) * this.cellW;
          const hy = (p.headRow + 0.5) * this.cellH;
          const dx = hx - pointerX;
          const dy = hy - pointerY;
          const dSq = dx * dx + dy * dy;

          if (dSq <= 90 * 90) {
            const dist = Math.max(8, Math.sqrt(dSq));
            const falloff = 1 - dist / 90;
            const pushDir = dx >= 0 ? 1 : -1;
            const velPush = pointerMoving ? Math.sign(pointerVx || pushDir) * 1.6 : pushDir;
            targetBend += (pushDir * 1.4 + velPush * 0.9) * falloff * (p.maxHeight * 0.28);
            if (pointerMoving) p.rustleTimer = 0.15;
          }

          if (dSq <= 120 * 120 && p.species >= Species.DAISY) {
            bloomTarget = Math.max(0.25, 1 - Math.sqrt(dSq) / 120);
          }
        }

        // Second-order spring lag so recovery overshoots naturally
        const bendForce = (targetBend - p.bend) * stiffness - p.bendVel * damping;
        p.bendVel += bendForce * dtSec;
        p.bend += p.bendVel * dtSec;

        const bloomForce = (bloomTarget - p.bloomSpring) * bloomStiff - p.bloomVel * bloomDamp;
        p.bloomVel += bloomForce * dtSec;
        p.bloomSpring += p.bloomVel * dtSec;

        // Lifecycle emissions (BLOOM pollen motes, WILT petals, SEEDING dandelion floaters)
        if (p.stage === PlantStage.BLOOM && p.species >= Species.DAISY) {
          p.moteCooldown -= dtSec;
          if (p.moteCooldown <= 0) {
            p.moteCooldown = 4 + this.rng() * 6;
            if (this.rng() < 0.35) {
              const hx = (p.headCol + 0.5) * this.cellW;
              const hy = (p.headRow + 0.5) * this.cellH;
              this.spawnParticle(
                2,
                hx,
                hy,
                (this.rng() - 0.5) * 18,
                -14 - this.rng() * 14,
                1.5 + this.rng(),
                G_MIDDOT,
                BUCKET.BLOOM_HI
              );
            }
          }
        } else if (p.stage === PlantStage.WILT && p.species >= Species.DAISY && p.petalDropped < 3) {
          if (this.rng() < dtSec * 0.45) {
            p.petalDropped++;
            const hx = (p.headCol + 0.5) * this.cellW;
            const hy = (p.headRow + 0.5) * this.cellH;
            this.spawnParticle(
              0,
              hx,
              hy,
              (this.rng() - 0.5) * 20,
              18 + this.rng() * 18,
              2.4 + this.rng() * 1.2,
              [G_DOT, G_TICK, G_TILDE][p.petalDropped % 3],
              BUCKET.BLOOM
            );
          }
        } else if (p.stage === PlantStage.SEEDING && !p.seedReleased && p.species >= Species.DAISY) {
          p.seedReleased = true;
          const hx = (p.headCol + 0.5) * this.cellW;
          const hy = (p.headRow + 0.5) * this.cellH;
          this.spawnParticle(
            1,
            hx,
            hy,
            18 + this.rng() * 25,
            -8 + this.rng() * 14,
            3.5 + this.rng() * 2.0,
            this.rng() < 0.5 ? G_STAR : G_MIDDOT,
            BUCKET.STEM
          );
        }
      }
    }

    // Update falling petals, dandelion floaters & pollen motes
    if (!reducedMotion) {
      for (let i = 0; i < MAX_FALLING; i++) {
        const fp = this.falling[i];
        if (!fp.active) continue;
        fp.age += dtSec;
        if (fp.age >= fp.life || fp.y > this.viewportH + 12) {
          // Dandelion floaters may root a new sprout at ground level
          if (fp.kind === 1 && fp.y >= this.viewportH * 0.85 && fp.x > 10 && fp.x < this.viewportW - 10) {
            if (this.rng() < 0.25) {
              this.plantFlower(fp.x / this.viewportW);
            }
          }
          fp.active = false;
          continue;
        }
        const flutter = Math.sin(fp.age * 4.2 + fp.phase) * 22;
        const windPush = this.gustActive ? 45 * this.gustDir : 8;
        fp.x += (fp.vx + flutter + windPush) * dtSec;
        fp.y += fp.vy * dtSec;
        if (fp.kind === 0) fp.vy += 12 * dtSec; // gravity on falling petals
      }

      // Dew sparkles on random leaf tips (2-5 visible, 0.4s life)
      this.dewCooldown -= dtSec;
      if (this.dewCooldown <= 0 && this.qualityLevel < 3) {
        this.dewCooldown = 0.14 + this.rng() * 0.18;
        for (let d = 0; d < MAX_DEW; d++) {
          if (!this.dew[d].active && this.plantCount > 0) {
            const pick = this.plants[Math.floor(this.rng() * this.plantCount)];
            if (pick.active && pick.plane !== Plane.GROUND && pick.headRow > 2) {
              this.dew[d].active = true;
              this.dew[d].col = pick.headCol;
              this.dew[d].row = pick.headRow;
              this.dew[d].age = 0;
              this.dew[d].life = 0.4;
            }
            break;
          }
        }
      }
      for (let d = 0; d < MAX_DEW; d++) {
        if (this.dew[d].active) {
          this.dew[d].age += dtSec;
          if (this.dew[d].age >= this.dew[d].life) this.dew[d].active = false;
        }
      }

      // Fireflies / Spores (pause gently near cursor)
      const fireflyCap = this.qualityLevel >= 3 ? Math.floor(this.fireflyCount * 0.5) : this.fireflyCount;
      for (let i = 0; i < fireflyCap; i++) {
        const f = this.fireflies[i];
        if (!f.active) continue;
        const distCursor = pointerActive ? Math.hypot(f.x - pointerX, f.y - pointerY) : 999;
        const slowFactor = distCursor < 95 ? 0.15 : 1.0;
        f.phase += dtSec * slowFactor;
        const nx =
          f.cx +
          Math.sin(f.phase * f.fx) * f.ax +
          noise.noise2D(i * 1.3, timeSec * 0.15) * 0.03;
        const ny =
          f.cy +
          Math.cos(f.phase * f.fy) * f.ay +
          noise.noise2D(i * 2.1 + 7, timeSec * 0.15) * 0.025;
        f.x = nx * this.viewportW;
        f.y = ny * this.viewportH;
      }

      // Dragonflies / Moths (hover-and-dart pattern in mid plane)
      for (let i = 0; i < this.dragonflyCount; i++) {
        const d = this.dragonflies[i];
        if (!d.active) continue;
        d.phase += dtSec * 14;
        if (d.hoverTimer > 0) {
          d.hoverTimer -= dtSec;
          d.x += Math.sin(d.phase * 0.5) * 8 * dtSec;
          d.y += Math.cos(d.phase * 0.7) * 5 * dtSec;
          if (d.hoverTimer <= 0) {
            d.tx = this.viewportW * (0.08 + this.rng() * 0.84);
            d.ty = this.viewportH * (0.58 + this.rng() * 0.30);
          }
        } else {
          const dx = d.tx - d.x;
          const dy = d.ty - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 14) {
            d.hoverTimer = 0.7 + this.rng() * 1.4;
          } else {
            const speed = 260;
            d.x += (dx / dist) * speed * dtSec;
            d.y += (dy / dist) * speed * dtSec;
          }
        }
      }
    }
  }

  private introScaleFor(p: Plant): number {
    const t = this.introElapsed;
    let start = 0;
    let dur = 0.6;
    if (p.plane === Plane.GROUND) {
      start = 0;
      dur = 0.6;
    } else if (p.plane === Plane.BACK) {
      start = 0.4;
      dur = 0.9;
    } else if (p.plane === Plane.MID) {
      start = 0.9;
      dur = 1.0;
    } else if (p.plane === Plane.FRONT || p.plane === Plane.CANOPY) {
      start = 1.4;
      dur = 1.0;
    }
    const u = Math.max(0, Math.min(1, (t - start) / dur));
    return u * u * (3 - 2 * u);
  }

  private renderPlantToTarget(
    p: Plant,
    timeSec: number,
    reducedMotion: boolean,
    setFn: (col: number, row: number, glyph: number, bucket: number, alpha: number, prio: number) => void
  ): void {
    const intro = reducedMotion ? 1 : this.introScaleFor(p);
    if (intro <= 0.04) return;

    // Lifecycle height multiplier
    let stageScale = 1.0;
    if (p.stage === PlantStage.SEED) stageScale = 0.15;
    else if (p.stage === PlantStage.SPROUT) stageScale = 0.38;
    else if (p.stage === PlantStage.GROWING) stageScale = 0.78;
    else if (p.stage === PlantStage.WILT) stageScale = 0.88;
    else if (p.stage === PlantStage.SEEDING) stageScale = 0.75;

    // Shorten grass smoothly when scrolling past Hero (1.0 -> 0.28)
    const scrollShrink = 1 - this.scrollT * 0.72;
    const canopyScale = p.plane === Plane.CANOPY ? Math.max(0.65, stageScale) : stageScale;
    const hCells = Math.max(
      1,
      Math.round(p.maxHeight * canopyScale * intro * scrollShrink)
    );

    // Fog / depth luminance & hue tuning per plane
    let baseAlpha = 0.65;
    let prioBase = 12;
    if (p.plane === Plane.GROUND) {
      baseAlpha = 0.32;
      prioBase = 4;
    } else if (p.plane === Plane.BACK) {
      baseAlpha = 0.45;
      prioBase = 8;
    } else if (p.plane === Plane.MID) {
      baseAlpha = 0.72;
      prioBase = 14;
    } else if (p.plane === Plane.FRONT) {
      baseAlpha = 0.92;
      prioBase = 20;
    } else if (p.plane === Plane.CANOPY) {
      baseAlpha = 0.56 * Math.max(0, 1 - this.scrollT * 1.8);
      if (baseAlpha <= 0.04) return;
      prioBase = 13;
    }

    const gustGlow = this.gustGlowBoost(p.baseCol);
    const alpha = Math.min(1, baseAlpha + gustGlow);

    // Ground clover/moss carpet (1-3 cells)
    if (p.species === Species.CLOVER) {
      const matGlyphs = [G_COMMA, G_DOT, G_COLON, G_SEMI, G_TILDE, G_W];
      for (let dy = 0; dy < hCells; dy++) {
        const span = 2 + (p.variant % 2);
        for (let dx = -span; dx <= span; dx++) {
          if (((dx + dy + p.variant) & 1) === 1 && dy > 0) continue;
          const g = matGlyphs[(Math.abs(dx) + dy + p.variant) % matGlyphs.length];
          const b = dy === 0 ? BUCKET.LEAF_DEEP : p.variant === 2 ? BUCKET.LEAF_B : BUCKET.LEAF_A;
          setFn(p.baseCol + dx, p.baseRow - dy, g, b, alpha * (0.75 + dy * 0.12), prioBase);
        }
      }
      p.headCol = p.baseCol;
      p.headRow = p.baseRow - hCells + 1;
      return;
    }

    // Canopy hanging vines/fronds from top edge (delicate, sparse)
    if (p.plane === Plane.CANOPY) {
      let tipCol = p.baseCol;
      let tipRow = p.baseRow;

      for (let s = 0; s < hCells; s++) {
        const frac = (s + 1) / Math.max(1, hCells);
        const dx = Math.round(
          p.lean * s * 0.28 +
          Math.sin(s * 0.5 + p.phase) * 0.35 +
          p.bend * frac * frac
        );
        const col = p.baseCol + dx;
        const row = p.baseRow + s;
        tipCol = col;
        tipRow = row;

        const isTip = s === hCells - 1;
        let g = G_PIPE;
        if (isTip) {
          g = G_V;
        } else if (dx > 0) {
          g = G_PAREN_R;
        } else if (dx < 0) {
          g = G_PAREN_L;
        } else {
          g = s % 3 === 0 ? G_COLON : G_PIPE;
        }

        const b =
          s === 0
            ? BUCKET.LEAF_DEEP
            : frac > 0.7
              ? BUCKET.LEAF_B
              : BUCKET.LEAF_MID;
        setFn(col, row, g, b, alpha * (0.72 + frac * 0.28), prioBase);

        // Occasional delicate single leaflet (only once per ~3 rows)
        if (!isTip && s > 0 && s % 3 === 1 && p.variant !== 0) {
          const side = ((s + p.variant) & 1) === 0 ? 1 : -1;
          setFn(
            col + side,
            row,
            p.variant === 1 ? G_COMMA : G_DOT,
            BUCKET.LEAF_A,
            alpha * 0.55,
            prioBase - 1
          );
        }
      }

      // Subtle small tip bud on bloom-stage vines only
      if (hCells >= 4 && p.variant === 1 && p.stage === PlantStage.BLOOM) {
        setFn(tipCol, tipRow, G_FLOWER_A, BUCKET.BLOOM, alpha * 0.9, prioBase + 1);
      }

      p.headCol = tipCol;
      p.headRow = tipRow;
      return;
    }

    // Standard & Giant upright botanical stems
    const rustleX = p.rustleTimer > 0 && !reducedMotion ? Math.round(Math.sin(timeSec * 58 + p.phase)) : 0;
    let tipCol = p.baseCol;
    let tipRow = p.baseRow;

    const stemBucket =
      p.plane === Plane.BACK
        ? BUCKET.LEAF_DEEP
        : p.plane === Plane.FRONT
          ? BUCKET.STEM
          : BUCKET.LEAF_A;
    const leafBucket =
      p.plane === Plane.BACK
        ? BUCKET.LEAF_A
        : p.plane === Plane.FRONT
          ? BUCKET.LEAF_B
          : BUCKET.LEAF_MID;

    for (let s = 0; s < hCells; s++) {
      const frac = (s + 1) / Math.max(1, hCells);
      const dipDrop = s === hCells - 1 ? Math.round(p.perchDip) : 0;
      const offset =
        Math.round(p.lean * frac * frac * (hCells * 0.35) + p.bend * frac * frac) +
        (s > 1 ? rustleX : 0);
      const col = p.baseCol + offset;
      const row = p.baseRow - s + dipDrop;

      let stemG = G_PIPE;
      if (offset > 0) stemG = G_SLASH;
      else if (offset < 0) stemG = G_BSLASH;

      if (p.species === Species.TALL_GRASS) {
        if (s === hCells - 1) stemG = offset >= 0 ? G_SLASH : G_CARET;
        setFn(col, row, stemG, s < 2 ? BUCKET.LEAF_DEEP : leafBucket, alpha * (0.65 + frac * 0.35), prioBase);
        if (p.variant === 2 && s > 1 && s % 3 === 0) {
          setFn(col + (offset >= 0 ? 1 : -1), row, G_TILDE, BUCKET.LEAF_A, alpha * 0.65, prioBase - 1);
        }
      } else if (p.species === Species.FERN) {
        setFn(col, row, stemG, stemBucket, alpha, prioBase);
        if (s >= 2) {
          const span = Math.max(1, Math.round(Math.sin(frac * Math.PI) * (p.plane === Plane.FRONT ? 4.5 : 2.8)));
          for (let k = 1; k <= span; k++) {
            const fg = k === span ? G_DOT : p.variant === 1 ? G_PLUS : G_X;
            const fb = k > span * 0.5 ? BUCKET.LEAF_B : leafBucket;
            setFn(col - k, row, fg, fb, alpha * (1 - k / (span + 2)), prioBase);
            setFn(col + k, row, fg, fb, alpha * (1 - k / (span + 2)), prioBase);
          }
        }
      } else if (p.species === Species.FOXGLOVE || p.species === Species.LUPINE || p.species === Species.LAVENDER) {
        setFn(col, row, stemG, stemBucket, alpha, prioBase);
        if (s > hCells * 0.45 && p.stage >= PlantStage.BUD) {
          const spireBloom =
            p.species === Species.LAVENDER
              ? G_COLON
              : p.stage === PlantStage.BLOOM
                ? G_FLOWER_B
                : G_O;
          const bCol =
            p.plane === Plane.FRONT && p.stage === PlantStage.BLOOM
              ? BUCKET.BLOOM_HI
              : p.species === Species.LAVENDER
                ? BUCKET.WING_2
                : BUCKET.BLOOM;
          if (s % 2 === 0) {
            setFn(col - 1, row, spireBloom, bCol, alpha, prioBase + 2);
            if (p.plane === Plane.FRONT && this.qualityLevel < 2) {
              // Subtle blur-like halo on foreground giants
              setFn(col - 2, row, G_DOT, BUCKET.BLOOM, alpha * 0.35, prioBase);
            }
          } else {
            setFn(col + 1, row, spireBloom, bCol, alpha, prioBase + 2);
          }
        }
      } else if (p.species === Species.THISTLE) {
        setFn(col, row, s % 2 === 0 ? G_X : stemG, stemBucket, alpha, prioBase);
        if (s > 1 && s % 3 === 0) {
          setFn(col - 1, row, G_LT, leafBucket, alpha * 0.8, prioBase);
          setFn(col + 1, row, G_GT, leafBucket, alpha * 0.8, prioBase);
        }
      } else {
        // Daisy, Bellflower, Poppy stems with side leaves
        setFn(col, row, stemG, stemBucket, alpha, prioBase);
        if (s === Math.floor(hCells * 0.45)) {
          setFn(col - 1, row, G_BSLASH, leafBucket, alpha * 0.85, prioBase);
          setFn(col + 1, row, G_SLASH, leafBucket, alpha * 0.85, prioBase);
        }
      }

      if (s === hCells - 1) {
        tipCol = col;
        tipRow = row;
      }
    }

    p.headCol = tipCol;
    p.headRow = tipRow - 1;

    // Bloom heads for flowering species
    if (p.species >= Species.DAISY && p.stage >= PlantStage.BUD) {
      // Load intro bloom wave from screen center
      const distCenter = Math.abs(p.baseCol - this.cols * 0.5) / Math.max(1, this.cols * 0.5);
      const bloomIntro = reducedMotion ? 1 : Math.max(0, Math.min(1, (this.introElapsed - 1.9 - distCenter * 0.65) / 0.5));
      if (bloomIntro <= 0.1) return;

      const bloomBoost = Math.max(0, p.bloomSpring);
      const bloomBucket =
        bloomBoost > 0.3 || p.plane === Plane.FRONT
          ? BUCKET.BLOOM_HI
          : p.stage === PlantStage.BUD
            ? BUCKET.BLOOM_BUD
            : BUCKET.BLOOM;

      // Subtle heliotropism (+/-1 cell toward pointer) handled in render via head offset
      const headR = tipRow - 1;
      const headC = tipCol;

      if (p.species === Species.BELLFLOWER) {
        setFn(headC, headR, G_Y, BUCKET.STEM, alpha, prioBase + 2);
        setFn(headC - 1, headR + 1, G_PAREN_L, bloomBucket, alpha, prioBase + 3);
        setFn(headC + 1, headR + 1, G_PAREN_R, bloomBucket, alpha, prioBase + 3);
        setFn(headC, headR + 1, G_V, BUCKET.BLOOM_HI, alpha, prioBase + 3);
      } else if (p.species === Species.POPPY) {
        setFn(headC, headR, p.stage === PlantStage.BLOOM ? G_AT : G_O, bloomBucket, alpha, prioBase + 3);
        if (p.stage === PlantStage.BLOOM) {
          setFn(headC - 1, headR, G_PAREN_L, BUCKET.BLOOM, alpha, prioBase + 2);
          setFn(headC + 1, headR, G_PAREN_R, BUCKET.BLOOM, alpha, prioBase + 2);
        }
      } else if (p.species === Species.THISTLE) {
        setFn(headC, headR, G_HASH, BUCKET.WING_2, alpha, prioBase + 3);
        setFn(headC, headR - 1, G_CARET, BUCKET.BLOOM, alpha, prioBase + 3);
      } else {
        // Daisy / Foxglove crown / Lupine tip
        const core =
          p.species === Species.DAISY
            ? G_FLOWER_A
            : p.species === Species.LUPINE
              ? G_FLOWER_C
              : G_FLOWER_B;
        setFn(headC, headR, core, bloomBucket, alpha, prioBase + 3);
        if (p.stage === PlantStage.BLOOM && (bloomBoost > 0.25 || p.plane === Plane.FRONT)) {
          const haloG = bloomBoost > 0.6 ? G_STAR : G_COLON;
          setFn(headC - 1, headR, haloG, BUCKET.BLOOM_HI, alpha * 0.9, prioBase + 2);
          setFn(headC + 1, headR, haloG, BUCKET.BLOOM_HI, alpha * 0.9, prioBase + 2);
          setFn(headC, headR - 1, G_DOT, BUCKET.BLOOM, alpha * 0.75, prioBase + 2);
        }
      }
    }
  }

  render(
    grid: CellGrid,
    noise: NoiseField,
    timeSec: number,
    pointerX: number,
    pointerY: number,
    pointerActive: boolean,
    reducedMotion: boolean
  ): void {
    const t = reducedMotion ? 0 : timeSec;
    const nowMs = timeSec * 1000;

    // 1. Static moss turf carpet composited un-sheared directly (zero dirty-cell churn)
    // Shortens smoothly toward bottom edge when scrolled down past Hero
    const baseMossFrac = 0.62 + this.scrollT * 0.29;
    const mossStartRow = Math.floor(this.rows * baseMossFrac);
    const shimmerTick = reducedMotion ? 0 : Math.floor(t * 5);
    const rampLen = this.inkRamp.length;
    for (let r = mossStartRow; r < this.rows; r++) {
      const rowOff = r * this.cols;
      for (let c = 0; c < this.cols; c++) {
        const idx = rowOff + c;
        let g = this.mossGlyphs[idx];
        if (g !== 0) {
          const h = (Math.imul(c, 374761393) + Math.imul(r, 668265263)) >>> 0;
          // Depth-of-field alpha contrast between distant and crisp moss cells
          const dofMod = (h & 3) === 0 ? 0.48 : (h & 7) === 1 ? 0.78 : 1.0;
          let bucket = this.mossBuckets[idx];
          // Quantized async background flicker (~5Hz across ~12% subset)
          if (!reducedMotion && rampLen >= 3 && (h & 7) === (shimmerTick & 7)) {
            g = this.inkRamp[(h + shimmerTick) % Math.min(5, rampLen)];
            if ((h & 16) !== 0) bucket = BUCKET.LEAF_MID;
          }
          grid.setCell(c, r, g, bucket, this.mossAlphas[idx] * dofMod, 4);
        }
      }
    }

    // 2. Cached offscreen planes (Ground clover + Back Meadow stems):
    //    Re-render ONLY during 3s load intro (at 10-20fps) or when a Ground/Back plant transitions stage.
    const cacheIntervalMs = this.qualityLevel >= 1 ? 100 : 50;
    const inIntro = this.introElapsed < 2.5;
    if (
      this.backCacheDirty &&
      (!inIntro || nowMs - this.backCache.lastRenderMs >= cacheIntervalMs)
    ) {
      this.backCache.lastRenderMs = nowMs;
      this.backCacheDirty = inIntro;
      this.backCache.clear();

      for (let i = 0; i < this.plantCount; i++) {
        const p = this.plants[i];
        if (!p.active || (p.plane !== Plane.GROUND && p.plane !== Plane.BACK)) continue;
        this.renderPlantToTarget(p, t, reducedMotion, (c, r, g, b, a) => {
          this.backCache.setCell(c, r, g, b, a);
        });
      }
    } else if (inIntro && nowMs - this.backCache.lastRenderMs >= cacheIntervalMs) {
      this.backCacheDirty = true;
    }

    // Composite cached Ground + Back Meadow stems with cheap per-row horizontal shear
    const bottomRowLimit = this.rows - 1;
    const shearAmp = reducedMotion ? 0 : this.globalWind(Math.floor(this.cols * 0.5), t) * 0.85;
    for (let r = Math.floor(this.rows * 0.50); r < this.rows; r++) {
      const heightFrac = (bottomRowLimit - r) / Math.max(1, this.rows * 0.38);
      const rowShear = r > this.rows - 4 ? 0 : Math.round(shearAmp * heightFrac * heightFrac * 1.4);
      const rowOff = r * this.cols;
      for (let c = 0; c < this.cols; c++) {
        const srcC = c - rowShear;
        if (srcC < 0 || srcC >= this.cols) continue;
        if (grid.isHeroValley(c, r)) continue;
        const idx = rowOff + srcC;
        const g = this.backCache.glyphs[idx];
        if (g === 0) continue;
        const bh = (Math.imul(c, 2246822519) + Math.imul(r, 3266489917)) >>> 0;
        const dof = (bh & 7) === 0 ? 0.76 : 1.0;
        grid.setCell(
          c,
          r,
          g,
          this.backCache.buckets[idx],
          this.backCache.alphas[idx] * dof + this.gustGlowBoost(c),
          8
        );
      }
    }

    // 2. Full-rate dynamic planes (Mid, Front Giants, Canopy)
    const skipCanopyMod = this.qualityLevel >= 4 ? 2 : 1;
    for (let i = 0; i < this.plantCount; i++) {
      const p = this.plants[i];
      if (!p.active || p.plane === Plane.GROUND || p.plane === Plane.BACK) continue;
      if (p.plane === Plane.CANOPY && i % skipCanopyMod !== 0) continue;

      this.renderPlantToTarget(p, t, reducedMotion, (c, r, g, b, a, prio) => {
        // Heliotropism (+/-10 deg => +/-1 col on bloom tip) within 300px of cursor
        let finalCol = c;
        if (
          !reducedMotion &&
          pointerActive &&
          prio >= 16 &&
          p.species >= Species.DAISY
        ) {
          const hx = c * this.cellW;
          const hy = r * this.cellH;
          if (Math.hypot(pointerX - hx, pointerY - hy) < 300) {
            finalCol += pointerX > hx ? 1 : pointerX < hx ? -1 : 0;
          }
        }
        if (grid.isHeroValley(finalCol, r)) return;
        grid.setCell(finalCol, r, g, b, a, prio);
      });
    }

    if (reducedMotion) return;

    const ambientVis = Math.max(0, 1 - this.scrollT * 1.5);
    if (ambientVis <= 0.04) return;

    // 3. Dew sparkles
    for (let d = 0; d < MAX_DEW; d++) {
      const dw = this.dew[d];
      if (!dw.active) continue;
      const a = Math.sin((dw.age / dw.life) * Math.PI) * 0.95 * ambientVis;
      grid.setCell(dw.col, dw.row, dw.age < 0.2 ? G_SPARK : G_MIDDOT, BUCKET.TRAIL_IVORY, a, 24);
    }

    // 4. Falling petals, dandelion floaters & pollen motes
    for (let i = 0; i < MAX_FALLING; i++) {
      const fp = this.falling[i];
      if (!fp.active) continue;
      const col = Math.floor(fp.x / this.cellW);
      const row = Math.floor(fp.y / this.cellH);
      const fade = 1 - fp.age / fp.life;
      grid.setCell(col, row, fp.glyph, fp.bucket, 0.85 * fade * ambientVis, 23);
    }

    // 5. Fireflies / Spores (3 size classes, soft flicker 1.5-4s)
    const fireflyCap = this.qualityLevel >= 3 ? Math.floor(this.fireflyCount * 0.5) : this.fireflyCount;
    for (let i = 0; i < fireflyCap; i++) {
      const f = this.fireflies[i];
      if (!f.active) continue;
      const col = Math.floor(f.x / this.cellW);
      const row = Math.floor(f.y / this.cellH);
      if (grid.isHeroValley(col, row)) continue;
      const flicker = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin((t / f.flickerPeriod) * Math.PI * 2 + f.phase));
      const g = f.sizeClass === 2 ? G_STAR : f.sizeClass === 1 ? G_MIDDOT : G_DOT;
      const b = f.sizeClass === 2 ? BUCKET.BLOOM_HI : i % 3 === 0 ? BUCKET.TRAIL_TEAL : BUCKET.TRAIL_IVORY;
      grid.setCell(col, row, g, b, flicker * 0.85 * ambientVis, 22);
    }

    // 6. Dragonflies / Moths (mid plane fast darting)
    for (let i = 0; i < this.dragonflyCount; i++) {
      const d = this.dragonflies[i];
      if (!d.active) continue;
      const col = Math.round(d.x / this.cellW);
      const row = Math.round(d.y / this.cellH);
      if (grid.isHeroValley(col, row)) continue;
      const wingUp = Math.sin(d.phase) > 0;
      const wingG = wingUp ? G_TILDE : G_MINUS;
      grid.setCell(col, row, G_PLUS, BUCKET.WING_0, 0.85 * ambientVis, 25);
      grid.setCell(col - 1, row, wingG, BUCKET.TRAIL_TEAL, 0.7 * ambientVis, 24);
      grid.setCell(col + 1, row, wingG, BUCKET.TRAIL_TEAL, 0.7 * ambientVis, 24);
    }

    // 7. Localized cursor scramble trail & expanding click ring wave over botanical cells
    this.applyScrambleEffects(grid, t);
  }

  private applyScrambleEffects(grid: CellGrid, timeSec: number): void {
    const rampLen = this.inkRamp.length;
    if (rampLen < 3) return;
    const scrambleFrame = Math.floor(timeSec * 16);
    const trailRadiusPx = Math.max(36, Math.min(72, this.viewportH * 0.065));
    const trailRadiusSq = trailRadiusPx * trailRadiusPx;

    // Cursor trail patch scramble
    for (let i = 0; i < MAX_SCRAMBLE_TRAIL; i++) {
      const age = this.trailAge[i];
      if (age >= TRAIL_LIFE_SEC) continue;
      const strength = (1 - age / TRAIL_LIFE_SEC);
      const cx = this.trailX[i];
      const cy = this.trailY[i];
      const cMin = Math.max(0, Math.floor((cx - trailRadiusPx) / this.cellW));
      const cMax = Math.min(this.cols - 1, Math.ceil((cx + trailRadiusPx) / this.cellW));
      const rMin = Math.max(0, Math.floor((cy - trailRadiusPx) / this.cellH));
      const rMax = Math.min(this.rows - 1, Math.ceil((cy + trailRadiusPx) / this.cellH));

      for (let r = rMin; r <= rMax; r++) {
        const py = (r + 0.5) * this.cellH;
        const dy = py - cy;
        const rowOff = r * this.cols;
        for (let c = cMin; c <= cMax; c++) {
          const idx = rowOff + c;
          if (grid.avoidMask[idx] === 1) continue;
          const prio = grid.nextPriority[idx];
          if (prio > 20) continue;
          const px = (c + 0.5) * this.cellW;
          const dx = px - cx;
          const dSq = dx * dx + dy * dy;
          if (dSq > trailRadiusSq) continue;
          const falloff = strength * (1 - dSq / trailRadiusSq);
          const h = (Math.imul(c, 374761393) + Math.imul(r, 668265263) + Math.imul(scrambleFrame, 1442695041)) >>> 0;
          const chance = prio > 0 ? falloff * 0.85 : falloff * 0.22;
          if ((h & 255) / 255 < chance) {
            const sg =
              prio > 0
                ? this.inkRamp[1 + (h % (rampLen - 1))]
                : this.inkRamp[h % Math.min(4, rampLen)];
            const sBucket = prio > 0 ? BUCKET.LEAF_B : BUCKET.TRAIL_TEAL;
            const sAlpha = prio > 0 ? Math.min(1, 0.55 + falloff * 0.45) : Math.min(0.45, falloff * 0.52);
            grid.setCell(c, r, sg, sBucket, sAlpha, Math.max(1, prio));
          }
        }
      }
    }

    // Expanding click wave ring scramble
    const bandHalf = 28;
    for (let i = 0; i < MAX_SCRAMBLE_WAVES; i++) {
      const age = this.waveAge[i];
      if (age >= WAVE_LIFE_SEC) continue;
      const lifeRatio = 1 - age / WAVE_LIFE_SEC;
      const ringR = 24 + age * 300;
      const outerR = ringR + bandHalf;
      const innerR = Math.max(0, ringR - bandHalf);
      const cx = this.waveX[i];
      const cy = this.waveY[i];
      const cMin = Math.max(0, Math.floor((cx - outerR) / this.cellW));
      const cMax = Math.min(this.cols - 1, Math.ceil((cx + outerR) / this.cellW));
      const rMin = Math.max(0, Math.floor((cy - outerR) / this.cellH));
      const rMax = Math.min(this.rows - 1, Math.ceil((cy + outerR) / this.cellH));

      for (let r = rMin; r <= rMax; r++) {
        const py = (r + 0.5) * this.cellH;
        const dy = py - cy;
        const rowOff = r * this.cols;
        for (let c = cMin; c <= cMax; c++) {
          const idx = rowOff + c;
          if (grid.avoidMask[idx] === 1) continue;
          const prio = grid.nextPriority[idx];
          if (prio > 20) continue;
          const px = (c + 0.5) * this.cellW;
          const d = Math.hypot(px - cx, dy);
          if (d < innerR || d > outerR) continue;
          const ringWeight = (1 - Math.abs(d - ringR) / bandHalf) * lifeRatio;
          const h = (Math.imul(c, 668265263) + Math.imul(r, 374761393) + Math.imul(scrambleFrame, 3266489917)) >>> 0;
          const chance = prio > 0 ? ringWeight * 0.9 : ringWeight * 0.28;
          if ((h & 255) / 255 < chance) {
            const sg =
              prio > 0
                ? this.inkRamp[1 + (h % (rampLen - 1))]
                : this.inkRamp[h % Math.min(5, rampLen)];
            const sBucket = prio > 0 ? BUCKET.BLOOM_HI : BUCKET.LEAF_B;
            const sAlpha = prio > 0 ? Math.min(1, 0.6 + ringWeight * 0.4) : Math.min(0.48, ringWeight * 0.55);
            grid.setCell(c, r, sg, sBucket, sAlpha, Math.max(1, prio));
          }
        }
      }
    }
  }

  getTelemetry(): GardenTelemetry {
    const speciesCounts: Record<number, number> = {};
    const heights: number[] = [];
    let stageMask = 0;

    for (let i = 0; i < this.plantCount; i++) {
      const p = this.plants[i];
      if (!p.active) continue;
      speciesCounts[p.species] = (speciesCounts[p.species] || 0) + 1;
      heights.push(p.maxHeight);
      stageMask |= 1 << p.stage;
    }

    let mean = 0;
    for (const h of heights) mean += h;
    mean = heights.length > 0 ? mean / heights.length : 0;

    let variance = 0;
    for (const h of heights) variance += (h - mean) * (h - mean);
    const stdDev = heights.length > 0 ? Math.sqrt(variance / heights.length) : 0;

    let stagesPresent = 0;
    for (let s = 0; s < 7; s++) {
      if ((stageMask & (1 << s)) !== 0) stagesPresent++;
    }

    return {
      plantCount: this.plantCount,
      speciesCounts,
      heightMean: Number(mean.toFixed(2)),
      heightStdDev: Number(stdDev.toFixed(2)),
      heightCv: mean > 0 ? Number((stdDev / mean).toFixed(3)) : 0,
      stagesPresent,
      gustActive: this.gustActive,
      qualityLevel: this.qualityLevel,
    };
  }
}
