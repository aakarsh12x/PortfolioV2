"use client";

import { useTimeOfDay } from "./TimeOfDay";
import { type Paint, usePixelStage } from "./usePixelStage";
import styles from "./AboutSection.module.css";

const daylightGrass = ["#739739", "#abc447", "#438441", "#2c6742", "#235a3e", "#164638"];
const daylightPetals = ["#ff9245", "#ffd348", "#f7f5da", "#d896ff", "#fffde9", "#ffc331"];
const nightGrass = ["#536dba", "#659ae0", "#364e92", "#2e4280", "#24366a", "#1d2956"];
const nightPetals = ["#ffae73", "#ffd27b", "#c0d8ff", "#c69eff", "#efdcff", "#ffbb6e"];
const fur: Record<string, string> = {
  x: "#412134", s: "#e25c1a", f: "#ff8c31", c: "#fff0ca", e: "#253540", r: "#f66722",
};
const fox = [
  "  xx            xx  ",
  "  xfx          xfx  ",
  "  xefx        xfex  ",
  "  xeefxxxxxxxxfeex  ",
  "  xesfffffffffsssx  ",
  "  xsffffffffffffsx  ",
  "  xffffffffffffffx  ",
  " xffccffffffffccffx ",
  " xfffeeffffffeefffx ",
  "xsccceeffffffeecccsx",
  " xccccffffffscccccx ",
  "  xccccceeeecccccx  ",
  "   xxcccceeccccxx   ",
  "     xssccccssx     ",
  "    xsrrsccsrrsx    ",
  "    xsrfccccfrsx    ",
  "    xsffccccffsx    ",
  "    xsffccccffsx    ",
  "    xsffccccffsx    ",
];

const meadow: Paint = (ctx, width, height, time, pointer, night) => {
  const grass = night ? nightGrass : daylightGrass;
  const petals = night ? nightPetals : daylightPetals;
  const stems = night ? ["#395889", "#4e76ab"] : ["#285b40", "#438345"];
  const u = width > 950 ? 3 : 2;
  const w = Math.ceil(width / u), h = Math.ceil(height / u);
  const px = pointer.x / u, py = pointer.y / u;
  ctx.scale(u, u);
  const rect = (color: string, x: number, y: number, dx = 1, dy = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), dx, dy);
  };
  const ground = (x: number) => h - 6 + Math.round(2 * Math.sin(x * .076) + 2 * Math.cos(x * .039));
  const gust = (x: number) => {
    const wave = Math.sin(time * 2.65 - x * .042);
    return wave + .52 * Math.sin(time * 4.8 - x * .05)
      + (x - px) * .41 * Math.max(0, 1 - Math.hypot(x - px, (py - h + 20) * .55) / 32);
  };

  // Short, overlapping layers of blades share one traveling wave.
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -5; x < w + 5; x += 2) {
      const length = 3 + Math.floor((.5 + .5 * Math.sin(59 * x + 73 * layer)) * (9 - 3 * layer));
      const base = ground(x) + layer * 2;
      const lean = gust(x) * .68 + Math.sin(75 * x);
      const color = grass[layer * 2 + (x % 6 === 0 ? 1 : 0)];
      rect(color, x, base - length / 3, 2, length + 8);
      for (let j = 0; j < length; j++) rect(color, x + lean * (j / length) ** 2, base - j, j > length * .68 ? 1 : 2);
    }
  }

  // A fox ducks behind the flowers and looks up at a nearby pointer.
  const fx = Math.round(.67 * w);
  const near = Math.max(0, 1 - Math.hypot(fx - px, h - 19 - py) / 48);
  const dip = Math.max(0, Math.sin(time * .82) - .84) * (1 - near);
  const fy = ground(fx) - 19 + Math.round(70 * dip - near * 3 + .7 * Math.sin(time * 3));
  fox.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      let cell = line[x];
      if (cell === " ") continue;
      if (y === 8 && time % 4.23 > 4 && cell === "e") cell = "f";
      rect(fur[cell], fx + x - 10, fy + y);
    }
  });

  for (let i = 0; i < w / 8; i++) {
    const x = Math.floor(i * 8 + 6 * Math.sin(i * 4.8));
    if (Math.abs(x - fx) < 13) continue;
    const base = ground(x) + 2;
    const length = Math.round(10 + 10 * (.5 + .5 * Math.sin(i * 8.2)) + (i % 4 === 0 ? 6 : 0));
    const wind = gust(x);
    const stem = stems[i % 3 ? 1 : 0];
    for (let y = 0; y < length; y++) {
      const sx = x + wind * (y / length) ** 2 * 2;
      rect(stem, sx, base - y);
      if (y === 6 || y === 10) {
        const side = y === 6 ? 1 : -1;
        rect(stem, sx + side, base - y - 1, 1, 2);
        rect(night ? "#7897dc" : "#61962e", sx + side * 2, base - y - 2, 1, 2);
      }
    }
    const cx = x + 2 * wind;
    const cy = base - length;
    const color = petals[i % petals.length];
    if (i % 6 === 3) {
      for (let k = 0; k < 5; k++) rect(k % 2 ? "#8550b8" : color, cx - k % 2, cy - k * 2, 2, 2);
    } else {
      rect(color, cx - 1, cy - 2, 3, 5);
      rect(color, cx - 2, cy - 1, 5, 3);
      rect(i % 2 ? "#af501e" : "#ffa514", cx - 1, cy - 1, 2, 2);
    }
  }

  for (let x = 0; x < w; x++) {
    const y = ground(x) + Math.round(Math.sin(x * 8) * 1.6);
    rect(night ? "#0a1030" : "#0e3031", x, y, 1, h - y + 2);
  }
  const bees = Math.ceil(w / 186);
  for (let i = 0; i < bees; i++) {
    const phase = time * 1.25 + 9 * i;
    const x = w * ((i + .5) / bees) + 22 * Math.cos(phase);
    const y = h * .26 + 4 * Math.sin(phase * 2.5);
    rect("#233244", x, y, 6, 3);
    rect("#ffb91e", x + 1, y, 2, 3);
    rect("#ffb91e", x + 4, y, 1, 3);
    const wing = Math.sin(time * 29) > 0 ? -3 : -1;
    rect("#76bad0", x + 1, y + wing, 2, 2);
    rect("#afe6ef", x + 3, y + wing, 2, 2);
  }
};

export function Meadow() {
  const { night } = useTimeOfDay();
  const ref = usePixelStage(meadow, night);
  return <div className={styles.meadow} aria-hidden><canvas ref={ref} /></div>;
}
