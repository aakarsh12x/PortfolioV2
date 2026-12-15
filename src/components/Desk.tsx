"use client";

import { useTimeOfDay } from "./TimeOfDay";
import { usePixelStage, type Paint } from "./usePixelStage";
import styles from "./FooterContact.module.css";

const stars = [
  [381, 99], [101, 232], [466, 158], [748, 156], [828, 343], [928, 178],
  [867, 357], [1195, 94], [1087, 389], [1032, 118], [278, 426], [664, 333],
  [60, 374], [1151, 323], [1223, 239], [628, 65], [568, 238], [310, 79],
];
const windows = [
  [80, 673], [112, 733], [307, 723], [419, 731], [467, 788], [528, 683],
  [232, 772], [183, 740], [323, 801], [531, 742], [402, 746], [390, 704],
];
const heart = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
const sleep = ["11111", "00010", "00100", "01000", "11111"];

function evening(ctx: CanvasRenderingContext2D, time: number) {
  const t = Math.floor(time * 12) / 12;
  stars.forEach(([x, y], i) => {
    const glow = (.5 + .5 * Math.sin(t * 1.7 + i * 2.9)) ** 4;
    ctx.fillStyle = i % 2 ? "#fff6d3" : "#c9d4ff";
    ctx.globalAlpha = .32 + glow * .68;
    ctx.fillRect(x - 1, y - 1, 3, 3);
    if (i % 3 === 0) {
      ctx.globalAlpha = glow * .78;
      ctx.fillRect(x, y - 5, 1.5, 11);
      ctx.fillRect(x - 5, y, 11, 1.5);
    }
  });
  const meteor = (time + 4) % 10;
  if (meteor < 1.3) {
    ctx.fillStyle = "#fffbea";
    for (let i = 0; i < 32; i++) {
      ctx.globalAlpha = Math.sin(Math.PI * meteor / 1.3) * (1 - i / 32);
      ctx.fillRect(Math.round(1286 - meteor * 328 + i * 4),
        Math.round(36 + meteor * 166 - i * 2), 4, i < 3 ? 4 : 2);
    }
  }

  windows.forEach(([x, y], i) => {
    ctx.globalAlpha = .34 + .34 * Math.cos(t * 1.33 + i * 7);
    ctx.fillStyle = "#ffed92";
    ctx.fillRect(x, y, 4, 5);
    ctx.globalAlpha *= .3;
    ctx.fillRect(x - 3, y - 3, 10, 11);
  });
}

function morning(ctx: CanvasRenderingContext2D, time: number) {
  // Distant birds circle between the peaks and the morning sun.
  ctx.fillStyle = "#214766";
  for (let i = 0; i < 4; i++) {
    const angle = time * .32 + i * 1.4;
    const x = Math.round(951 + 81 * Math.cos(angle) + i * 31);
    const y = Math.round(316 + 22 * Math.sin(angle * 1.6) + i * 12);
    const stroke = Math.sin(time * 4.1 + i * 3.2);
    ctx.globalAlpha = i % 2 ? .62 : .88;
    for (let j = -4; j <= 4; j++) {
      const wing = Math.abs(j) * (1.3 + stroke) - .27 * j * j;
      ctx.fillRect(x + j * 2, y - Math.round(wing), 2, 2);
    }
  }
  ctx.fillStyle = "#fff6c3";
  for (let i = 0; i < 17; i++) {
    const pulse = (.5 + .5 * Math.sin(time * 1.8 + i)) ** 3;
    ctx.globalAlpha = pulse;
    const x = 224 + (i * 17 % 68);
    const y = 783 + (i * 41 % 98);
    ctx.fillRect(x, y, 3 + Math.round(pulse * 6), 2);
  }
}

// The canvas and the painting share an aspect ratio and crop. Draw in the
// original 1672 × 941 coordinate space, including on portrait screens.
const paint: Paint = (ctx, w, h, time, pointer, night) => {
  ctx.scale(w / 1672, h / 941);
  const t = Math.floor(time * 12) / 12;

  if (night) evening(ctx, time);
  else morning(ctx, time);

  // A few extra keystrokes at the end of the last line.
  const typed = Math.min(11, Math.floor((t * 3) % 17));
  ctx.fillStyle = "#9fe6ef";
  ctx.globalAlpha = .9;
  for (let i = 0; i < typed; i++) {
    if (i !== 4) ctx.fillRect(1270 + i * 6, 658, 6, 4);
  }
  if (t % 1.1 < .6) ctx.fillRect(1272 + typed * 6, 655, 3, 9);

  // Wisps from the coffee and specks of dust in the desk lamp's light.
  for (let i = 0; i < 18; i++) {
    const age = (t * .21 + i / 18) % 1;
    ctx.globalAlpha = .21 * Math.sin(age * Math.PI);
    ctx.fillStyle = "#ffe3cb";
    ctx.fillRect(Math.round(1461 + 15 * Math.sin(age * 10 + t) + age * 8),
      Math.round(622 - age * 145), 10 + Math.floor(age * 7), 10);
    ctx.fillStyle = "#ffe79e";
    ctx.globalAlpha = .85 * Math.sin(age * Math.PI) ** 2;
    const x = 1260 + (i * 77) % 220 + Math.sin(i + t * .86) * 12;
    ctx.fillRect(Math.round(x), Math.round(489 - age * 98), 2, 2);
  }

  const petting = Math.hypot((pointer.x * 1672 / w - 993) / 116, (pointer.y * 941 / h - 679) / 68) < 1;
  const symbol = petting ? heart : sleep;
  ctx.fillStyle = petting ? "#ff8360" : "#fff4c9";
  for (let i = 0; i < 2; i++) {
    // Stagger the hearts so hovering never starts in a gap between them.
    const age = petting ? ((t / 2.25 + i * .5) % 1) * .58 : (t / 5.5 + i * .21) % 1;
    if (age > .58) continue;
    const px = (petting ? 1025 : 982) - age * 79 + Math.sin(t * 1.4 + i) * 6;
    const py = 627 - age * 134;
    const size = (petting ? 3 : 2) + Math.floor(age * 3);
    ctx.globalAlpha = Math.sin(age * Math.PI / .58);
    symbol.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") ctx.fillRect(Math.round(px) + x * size, Math.round(py) + y * size, size, size);
      }
    });
  }
};

export function Desk() {
  const { night } = useTimeOfDay();
  const ref = usePixelStage(paint, night);
  return (
    <div className={styles.scenery} data-night={night} aria-hidden>
      <div className={styles.desk}>
        <canvas ref={ref} />
        <svg className={styles.mail} viewBox="124 8 88 48" shapeRendering="crispEdges">
          {[-1, 1].map(side => (
            <g key={side} transform={`translate(168, 32) scale(${side},1)`}>
              <g className={styles.wing}>
                <path fill="#382a47" d="M16 -4h6v-4h6v-4h6v-4h9v12h-4v8h-7v6H16z" />
                <path fill="#fffde7" d="M17 -1h8v-4h6v-4h6v-4h3v7h-5v4h-7v3h8v2h-8v4H17z" />
              </g>
            </g>
          ))}
          <path fill="#382a47" d="M149 18h38v3h3v24h-3v3h-38v-3h-3V21h3z" />
          <path fill="#fbb897" d="M149 21h38v24h-38z" />
          <path fill="#fff5ce" d="M149 25l19 15 19-15v18h-38z" />
          <path fill="#ce6362" d="M149 22h38l-19 17z" />
          <path fill="#ffffe3" d="M149 21h38l-19 14z" />
          <path fill="#ee4835" d="M163 30h4v2h2v-2h4v6h-2v2h-2v2h-2v-2h-2v-2h-2z" />
        </svg>
      </div>
    </div>
  );
}
