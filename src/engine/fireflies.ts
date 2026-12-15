import type { GardenLayer } from "./garden";
import type { CellGrid, GridMetrics } from "./grid";
import { createRng } from "./noise";

const TAU = Math.PI * 2;

// Bake each glowing character once. The separate transparent layer allows
// sub-cell flight without clearing or redrawing the meadow under each light.
function glowSprite(glyph: string, radius: number, font: string, dpr: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = Math.round(radius * 2 * dpr);
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  ctx.scale(dpr, dpr);
  ctx.translate(radius, radius);
  const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  bloom.addColorStop(0, "#ffec77ee");
  bloom.addColorStop(0.1, "#ffc73688");
  bloom.addColorStop(0.3, "#f8a92338");
  bloom.addColorStop(0.65, "#f88b110d");
  bloom.addColorStop(1, "#f88b1100");
  ctx.fillStyle = bloom;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.font = `400 ${Math.max(10, radius * 0.58)}px ${font}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fffacc";
  const m = ctx.measureText(glyph);
  ctx.fillText(glyph, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return sprite;
}

function population(seed: number, width: number, height: number, density: number) {
  const random = createRng(seed);
  const count = Math.round((width < 768 ? 19 : width < 1024 ? 27 : 38) * Math.sqrt(density));
  return Array.from({ length: count }, (_, index) => {
    const x = width * (0.04 + 0.92 * random());
    const y = height * (0.11 + 0.78 * Math.sqrt(random()));
    return {
      x, y, homeX: x, homeY: y, vx: 0, vy: 0,
      phase: TAU * random(),
      rate: 0.58 + random() * 0.6,
      size: index % 3,
      visibility: 0,
      orbit: -1,
      perch: -1,
      rest: 6 + random() * 26,
    };
  });
}

export class FireflyLayer {
  private ctx: CanvasRenderingContext2D | null;
  private sprites: HTMLCanvasElement[] = [];
  private flies: ReturnType<typeof population> = [];
  private time = 0;
  private tapTime = 0;
  private tapX = 0;
  private tapY = 0;
  private cluster = false;

  constructor(private canvas: HTMLCanvasElement, private seed: number) {
    this.ctx = canvas.getContext("2d");
  }

  configure(metrics: GridMetrics, font: string, density: number) {
    const { width, height, dpr } = metrics;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.sprites = [
      glowSprite("·", 12, font, dpr),
      glowSprite("+", 18, font, dpr),
      glowSprite("*", 24, font, dpr),
    ];
    this.flies = population(this.seed, width, height, density);
    this.cluster = false;
  }

  attractTap(x: number, y: number) {
    this.tapX = x;
    this.tapY = y;
    this.tapTime = 3.4;
    this.cluster = false;
  }

  private gather(x: number, y: number, count: number) {
    const distance = (f: typeof this.flies[number]) => (f.x - x) ** 2 + (f.y - y) ** 2;
    const nearest = [...this.flies].sort((a, b) => distance(a) - distance(b));
    nearest.forEach((f, i) => {
      f.orbit = i < count ? i : -1;
    });
  }

  render(
    grid: CellGrid, garden: GardenLayer, dt: number, reduced: boolean,
    pointerX: number, pointerY: number, idleMs: number, speed: number
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width, height, cellW, cellH, cols, dpr } = grid.metrics;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (reduced) {
      this.tapTime = 0;
      this.cluster = false;
      return;
    }

    this.time += dt;
    this.tapTime = Math.max(0, this.tapTime - dt);
    const x = this.tapTime > 0 ? this.tapX : pointerX;
    const y = this.tapTime > 0 ? this.tapY : pointerY;
    const still = this.tapTime > 0 || idleMs > 380;
    if (still && !this.cluster) this.gather(x, y, width < 768 ? 5 : 8);
    this.cluster = still;

    const t = this.time;
    const range = Math.min(60, width * 0.1);
    for (const f of this.flies) {
      const beat = t * f.rate + f.phase;
      const attracted = still && f.orbit >= 0;
      let tx = f.homeX + range * (Math.sin(beat * 0.62) + 0.21 * Math.sin(beat * 1.72));
      let ty = f.homeY + 34 * Math.cos(beat * 0.82) + 9 * Math.sin(beat * 1.89);
      f.rest -= dt;
      if (attracted) {
        // Different phases and radii create a loose swarm around the cursor.
        const angle = f.orbit * 2.4 + t * (0.6 + f.rate * 0.7);
        const radius = 23 + (f.orbit % 4) * 11 + 8 * Math.sin(beat * 2.2);
        tx = x + Math.cos(angle) * radius;
        ty = y + Math.sin(angle) * radius * 0.81 + 7 * Math.sin(beat * 1.55);
        f.perch = -1;
        f.rest = 9 + f.phase;
      } else if (f.rest <= 0) {
        // A few stop to rest on an open flower, drifting back up as it sways.
        if (f.perch < 0) {
          const flower = garden.pickPerchTarget(f.x, f.y);
          if (flower && Math.hypot(f.x - flower.x, f.y - flower.y) < 115) f.perch = flower.index;
        }
        const tip = f.perch >= 0 && f.rest > -3 ? garden.setPerchDip(f.perch, 0.65) : null;
        if (tip) {
          tx = tip.x;
          ty = tip.y - 7;
        } else {
          f.perch = -1;
          f.rest = 15 + f.phase * 2;
        }
      }

      const dx = f.x - x;
      const dy = f.y - y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const scatter = !still && speed > 180 ? Math.max(0, 110 - dist) : 0;
      const spring = attracted ? 22 : 5;
      const drag = Math.exp(-dt * (attracted ? 7 : 4));
      const wind = garden.windAt(f.x, t);
      f.vx = (f.vx + dt * ((tx - f.x) * spring + (dx / dist) * scatter * 16 + wind * 46)) * drag;
      f.vy = (f.vy + dt * ((ty - f.y) * spring + (dy / dist) * scatter * 16)) * drag;
      f.x = Math.max(6, Math.min(width - 6, f.x + f.vx * dt));
      f.y = Math.max(6, Math.min(height - 6, f.y + f.vy * dt));

      const index = Math.floor(f.y / cellH) * cols + Math.floor(f.x / cellW);
      const visible = grid.avoidMask[index] ? 0 : 1;
      f.visibility += (visible - f.visibility) * Math.min(1, dt * 12);
      if (!visible) continue;
      const pulse = 0.5 + 0.5 * Math.sin(beat * 2.4);
      const light = (attracted ? 0.58 : 0.2) + pulse * pulse * (attracted ? 0.42 : 0.8);
      const sprite = this.sprites[f.size];
      const velocity = Math.hypot(f.vx, f.vy);
      if (velocity > 80) {
        // Leave a dotted glint behind a darting light as it joins the swarm.
        const gap = Math.min(0.07, 12 / velocity);
        const dot = 12 * dpr;
        for (let i = 1; i <= 3; i++) {
          const dx = f.x - f.vx * gap * i;
          const dy = f.y - f.vy * gap * i;
          if (grid.avoidMask[Math.floor(dy / cellH) * cols + Math.floor(dx / cellW)]) break;
          ctx.globalAlpha = (0.48 / i) * Math.min(1, (velocity - 80) / 130) * f.visibility;
          ctx.drawImage(this.sprites[0], dx * dpr - dot / 2, dy * dpr - dot / 2, dot, dot);
        }
      }
      ctx.globalAlpha = f.visibility * light;
      const radius = sprite.width / 2;
      ctx.drawImage(sprite, Math.round(f.x * dpr - radius), Math.round(f.y * dpr - radius));
    }
    ctx.globalAlpha = 1;
  }

  getDebugSummary() {
    return {
      activeCount: this.flies.length,
      orbitingCount: this.cluster ? this.flies.filter(f => f.orbit >= 0).length : 0,
      perchingCount: this.flies.filter(f => f.perch >= 0).length,
    };
  }
}
