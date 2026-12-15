"use client";

import { usePixelStage, type Paint } from "./usePixelStage";
import styles from "./SkyLife.module.css";

// Each half-wing is a row of pixel heights, from shoulder to tip.
const wings = [
  [1, 2, 3, 4, 5, 5],
  [1, 2, 3, 4, 4, 4, 3],
  [1, 2, 3, 3, 3, 2, 2],
  [1, 2, 2, 2, 1, 1, 0],
  [1, 1, 1, 0, -1, -2],
  [1, 0, -1, -2, -3],
];
const beat = [2, 1, 0, 0, 1, 2, 3, 4, 5, 4, 3, 2];

const flock = [
  { x: 0.57, y: 0.407, size: 0.82, phase: 2.4 },
  { x: 0.603, y: 0.311, size: 1.02, phase: 4.8 },
  { x: 0.63, y: 0.363, size: 1.4, phase: 0.25 },
  { x: 0.665, y: 0.421, size: 0.9, phase: 3.9 },
  { x: 0.69, y: 0.332, size: 1.15, phase: 1.36 },
];

function drawFlock(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const narrow = w <= 680 || w / h <= 0.8;
  const breezeX = 0.012 * Math.cos(t * 0.37);
  const breezeY = 0.007 * Math.sin(t * 0.37);
  for (const [i, bird] of flock.entries()) {
    const arc = t * (0.4 + 0.034 * i) + bird.phase;
    const drift = bird.x + 0.014 * Math.cos(arc) + breezeX;
    const x = Math.round(w * (narrow ? 0.5 + (drift - 0.63) * 1.9 : drift));
    const rise = bird.y + 0.012 * Math.sin(arc) + breezeY;
    const y = Math.round(h * (narrow ? 0.59 + (rise - 0.36) * 0.62 : rise));
    const unit = bird.size * Math.min(1.55, Math.max(0.8, w / 1440));
    // Two quick strokes between glides. Bank one wing as the bird turns.
    const cycle = (t + bird.phase) % (4.7 + i * 0.34);
    const stroke = cycle < 1.25 ? beat[Math.floor(cycle * 19.2) % beat.length] : 2;
    ctx.fillStyle = "#143744";
    ctx.globalAlpha = Math.min(1, bird.size * 0.84);
    ctx.fillRect(x, y, Math.ceil(unit), Math.round(2 * unit));
    for (const side of [-1, 1]) {
      const bank = side * Math.sin(arc) > 0.5 ? -1 : 0;
      const wing = wings[Math.max(0, stroke + bank)];
      for (let j = 0; j < wing.length; j++) {
        const left = side > 0 ? j + 1 : -j - 1;
        const x0 = Math.round(left * unit);
        const top = Math.round(-wing[j] * unit);
        const thickness = j < 3 ? 2 : 1;
        ctx.fillRect(
          x + x0, y + top,
          Math.max(1, Math.round((left + 1) * unit) - x0),
          Math.max(1, Math.round((thickness - wing[j]) * unit) - top),
        );
      }
    }
  }
}

function drawLights(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, night: boolean) {
  const count = Math.min(26, Math.ceil(w / 72));
  for (let i = 0; i < count; i++) {
    const phase = i * 2.4;
    if (night) {
      const x = Math.round(w * ((i * 0.618 + 0.08) % 1));
      const y = Math.round(h * (0.2 + 0.16 * Math.sin(i * 3.8)));
      ctx.fillStyle = "#edfcff";
      ctx.globalAlpha = 0.53 + 0.36 * Math.cos(t * 1.45 + phase);
      ctx.fillRect(x, y, 2, 2);
      if (i % 4 === 0) {
        ctx.globalAlpha *= 0.5;
        ctx.fillRect(x - 2, y, 6, 2);
        ctx.fillRect(x, y - 2, 2, 6);
      }
    }
    const age = (i * 0.382 + t / (6 + (i % 5))) % 1;
    const x = Math.round(((i + 0.5) / count) * w + 14 * Math.sin(phase + t * 0.7));
    const y = Math.round(h * (0.91 + 0.04 * Math.sin(phase) - 0.17 * age));
    const pulse = Math.sin(Math.PI * age) ** 2;
    ctx.fillStyle = night ? "#ffe886" : "#fffac4";
    ctx.globalAlpha = pulse * (0.64 + 0.32 * Math.sin(phase + t * 2));
    ctx.fillRect(x, y, 2, 2);
    if (night) {
      ctx.globalAlpha *= 0.24;
      ctx.fillRect(x - 2, y - 2, 6, 6);
    }
  }
}


const colors = ["#95bb36", "#fa963c", "#d4e74e", "#ffe691", "#519e47", "#fffde1"];

const sky: Paint = (ctx, w, h, time, pointer, night) => {
  const mobile = w <= 680 || w / h <= .8;
  if (!night) drawFlock(ctx, w, h, time);
  drawLights(ctx, w, h, time, night);

  // Leaves drift in the lee of the pine. Each one turns edge-on as it tumbles.
  const count = Math.max(10, Math.min(34, w / 54));
  for (let i = 0; i < count; i++) {
    const age = (time / (8 + i % 6) + i * .618) % 1;
    const phase = 1.8 * time + i * 17;
    const far = i % 3 === 0;
    let x = w * (1.02 - age * (far ? 1.12 : .56)) + Math.sin(phase) * 18;
    let y = h * ((mobile ? .45 : .13) + (i * .121) % .33 + age * (mobile ? .32 : .55)) + Math.cos(phase * .7) * 24;
    const dx = x - pointer.x, dy = y - pointer.y;
    const wind = Math.max(0, 1 - Math.hypot(dx, dy) / 116);
    x += wind * (dx - 14);
    y += wind * (dy - 28);
    const u = (far || mobile ? 1 : 2);
    x = Math.round(x);
    y = Math.round(y);
    ctx.globalAlpha = Math.min(1, age * 10, (1 - age) * 8) * (far ? .66 : .95);
    ctx.fillStyle = night ? "#ffd27b" : colors[i % colors.length];
    const tilt = Math.round(Math.sin(phase * 1.15));
    const span = Math.round(1 + Math.abs(Math.cos(phase * 1.6)) * 2);
    ctx.fillRect(x, y, u * span, u);
    if (night) {
      ctx.globalAlpha *= .26;
      ctx.fillRect(x - 2, y - 2, u * span + 4, u + 4);
    } else {
      ctx.fillRect(x - u, y + u * tilt, u * span, u);
      ctx.fillStyle = i % 3 ? "#5b8c32" : "#ec8133";
      ctx.fillRect(x + u * span, y - u * tilt, u, u);
    }
  }
  if (night) {
    const phase = time % 8;
    if (phase < 1.2) {
      const start = w * (mobile ? 1.07 - phase * .29 : .81 - phase * .36);
      const rise = h * (.065 + phase * .34);
      ctx.fillStyle = "#fffad6";
      for (let i = 0; i < 40; i++) {
        ctx.globalAlpha = (1 - i / 40) * Math.sin(phase / 1.2 * Math.PI);
        ctx.fillRect(Math.round(start + i * 3), Math.round(rise - i * 1.6), 3, i < 3 ? 3 : 1);
      }
    }
  }
};

export function SkyLife({ night }: { night: boolean }) {
  const ref = usePixelStage(sky, night);
  return <canvas className={styles.sky} ref={ref} aria-hidden="true" />;
}
