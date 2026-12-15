import { useEffect, useRef } from "react";
import { SITE_INFO } from "@/content/site";
import styles from "./ExperienceSection.module.css";

const size = 1254;
type Point = readonly [number, number];

export const stops = SITE_INFO.experience.map(({ point }): Point => point);

// Trace the center of the illustrated road in the source image's coordinates.
const bends: Point[][] = [
  [[589, 216], [494, 225], [420, 236], [360, 255], [332, 281]],
  [[331, 346], [363, 366], [412, 382], [499, 394], [632, 407], [729, 421],
    [791, 442], [819, 463]],
  [[824, 522], [802, 546], [751, 571], [682, 600], [628, 644], [585, 664],
    [504, 684], [391, 703], [292, 726], [227, 751]],
  [[150, 809], [132, 845], [143, 881], [185, 912], [258, 940], [353, 958],
    [454, 973], [529, 991], [597, 1023], [631, 1054]],
];

const road: { x: number; y: number; distance: number }[] = [];
function addPoint([x, y]: Point) {
  const prev = road.at(-1);
  const distance = prev ? prev.distance + Math.hypot(x - prev.x, y - prev.y) : 0;
  road.push({ x, y, distance });
  return distance;
}

const milestones = stops.map(([x, y], i) => {
  if (i) bends[i - 1].forEach(addPoint);
  return addPoint([x * size / 100, y * size / 100]);
});

const ink: Record<string, string> = {
  k: "#131422", h: "#292436", m: "#504052", s: "#e58855", p: "#ffc084",
  c: "#ffdfab", a: "#f04d14", o: "#ff8120", y: "#ffc755", r: "#96281c",
  b: "#263446", t: "#59768a", g: "#7b432a", l: "#c2844e",
};

const head = [
  ".......kk..kk....",
  ".....kkhhkkhhkk..",
  "....khhhmmmmhhkk.",
  "...kkhmmhhhhhhhk.",
  "..khhmhhhhhhhhhkk",
  "...khhhhhhhkhhkk.",
  "...khhhkkhkpkppk.",
  "...khhkpskpppppk.",
  "....khkpspppkppk.",
  "....kkkkspppkpck.",
  ".......kssppppk..",
  "........kkkkkk...",
];

const jacket = [
  "...kkkkkooyyook..",
  "..klllkaooooaak..",
  "..klggkkkaakkok..",
  "..klggkaookoyok..",
  "..kbbbkaoooyook..",
  "..ktbgkaooooook..",
  "...kkkkaaaaaoak..",
  "......kkkkkkkk...",
];

const legs = [
  ["...kbbkbbk..", "...ktkkbtk..", "...kbkkbbk..", "...kggkkggk.", "...kkkkkkkk."],
  ["...kbbkbbk..", "..ktbkkbtk..", "..kbk..kbbk.", ".kggk..kgggk", ".kkkk..kkkkk"],
  ["...kbbkbbk..", "...kbkkbtk..", "..kggkkbbk..", "..kkkkkgggk.", "......kkkkk."],
  ["...kbbkbbk..", "...ktbkkbbk.", "..kbkk.kggk.", ".kggk..kkkk.", ".kkkk......."],
];

const arm = [
  ["..kkk..", ".koyok.", ".koaak.", ".kook..", ".kpsk..", "..kk..."],
  ["...kkk.", "..koyok", ".koaak.", "kookk..", "kpsk...", ".kk...."],
  ["..kkk..", ".koyok.", ".koaak.", ".kook..", ".kpsk..", "..kk..."],
  [".kkk...", "koyok..", ".koaakk", "..kookp", "...kpsk", "....kk."],
];

function drawWalker(ctx: CanvasRenderingContext2D, stride: number, facing: number) {
  ctx.clearRect(0, 0, 18, 25);
  ctx.setTransform(facing, 0, 0, 1, facing < 0 ? 18 : 0, 0);
  function layer(rows: string[], x: number, y: number) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        ctx.fillStyle = ink[row[i]];
        ctx.fillRect(x + i, y + j, 1, 1);
      }
    });
  }
  const bounce = stride % 2;
  layer(legs[stride], 4, 20);
  layer(jacket, 0, 12 - bounce);
  layer(head, 0, 1 - bounce);
  layer(arm[stride], 6, 14 - bounce);
}

function Walker({ current }: { current: number }) {
  const position = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLCanvasElement>(null);
  const progress = useRef(milestones[current]);

  useEffect(() => {
    const node = position.current;
    const ctx = sprite.current?.getContext("2d");
    if (!node || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = progress.current;
    const target = milestones[current];
    const direction = Math.sign(target - start);
    const duration = Math.min(1750, 440 + Math.abs(target - start) * 0.42);
    const startTime = performance.now();
    let frame = 0;
    let pose = 0;

    function walk(now: number) {
      if (!node || !ctx) return;
      const t = reduced.matches || !direction ? 1 : Math.min(1, (now - startTime) / duration);
      const distance = t === 1 ? target : start + (target - start) * t;
      progress.current = distance;
      const i = Math.max(1, road.findIndex(p => p.distance >= distance));
      const a = road[i - 1];
      const b = road[i];
      const part = (distance - a.distance) / (b.distance - a.distance);
      const x = a.x + (b.x - a.x) * part;
      const y = a.y + (b.y - a.y) * part;
      node.style.transform = `translate(${x * 100 / size}%, ${y * 100 / size}%)`;
      const facing = t === 1 ? (x > size / 2 ? -1 : 1) : (b.x > a.x ? 1 : -1) * direction;
      const stride = t === 1 ? 0 : Math.floor((now - startTime) / 78) % 4;
      if (pose !== facing * (stride + 1)) {
        drawWalker(ctx, stride, facing);
        pose = facing * (stride + 1);
      }
      if (t < 1) frame = requestAnimationFrame(walk);
    }

    walk(startTime);
    return () => cancelAnimationFrame(frame);
  }, [current]);

  return (
    <div className={styles.traveler} ref={position}>
      <canvas width="18" height="25" ref={sprite} />
    </div>
  );
}

export function CareerTrail({ current }: { current: number }) {
  return (
    <div className={styles.trail} aria-hidden="true">
      <svg viewBox="0 0 1254 1254" fill="#fff" shapeRendering="crispEdges">
        <g className={styles.campfire}>
          <path fill="#dc4818" d="M137 310v-18h6v-12h6v4h7v-20h7v10h7v14h6v-6h5v28z" />
          <path fill="#ff9d27" d="M144 311v-14h8v-5h4v-13h6v16h7v4h6v12z" />
          <path fill="#fff4af" d="M151 312v-9h5v-6h6v6h6v9z" />
        </g>
        <g className={styles.ripples} fill="#fffff4">
          <path d="M77 730h29v5H77zM294 621h24v6h-24zM491 630h33v5h-33zM882 640h27v4h-27zM1104 551h22v5h-22z" />
        </g>
        {[0, 1, 2].map(i => (
          <path key={i} className={styles.smoke} d="M1130 674h22v-19h-22z"
            style={{ animationDelay: `${-i * 1.7}s` }} />
        ))}
        {[782, 889, 861, 822, 754, 731, 830].map((x, i) => (
          <path key={x} className={styles.petal} fill={i % 2 ? "#ffc0d5" : "#fff2f7"}
            d={`M${x} ${760 + (i * 45) % 92}h13v6h-6v6h-7z`}
            style={{ animationDelay: `${-i * .92}s` }} />
        ))}
      </svg>
      <Walker current={current} />
    </div>
  );
}
