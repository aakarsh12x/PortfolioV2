import fs from "node:fs";
import path from "node:path";

const FRAMES = 24;
const WIDTH = 52;
const HEIGHT = 26;
const RAMP = " .,:;-=+*oO0#%@M";

interface Pt {
  x: number;
  y: number;
  z: number;
  weight: number;
}

// Build a sculptural 3D botanical fern-and-blossom specimen point cloud
// inspired by stipple / ASCII printmaking density.
function buildSpecimenCloud(): Pt[] {
  const pts: Pt[] = [];

  // Curved primary stem
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const y = 0.9 - t * 1.65;
    const x = Math.sin(t * 2.2) * 0.16 - 0.05;
    const z = Math.cos(t * 1.7) * 0.08;
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2;
      pts.push({
        x: x + Math.cos(a) * 0.028,
        y,
        z: z + Math.sin(a) * 0.028,
        weight: 0.95,
      });
    }
  }

  // Paired frond pinnae along the stem
  const pairs = 6;
  for (let p = 0; p < pairs; p++) {
    const frac = 0.22 + (p / (pairs - 1)) * 0.62;
    const stemY = 0.9 - frac * 1.65;
    const stemX = Math.sin(frac * 2.2) * 0.16 - 0.05;
    const stemZ = Math.cos(frac * 1.7) * 0.08;
    const span = Math.sin(frac * Math.PI) * 0.64 + 0.18;

    for (const side of [-1, 1]) {
      const pitch = 0.24 + frac * 0.14;
      const yaw = side * (0.38 + (p % 2) * 0.18);
      for (let s = 0; s <= 36; s++) {
        const u = s / 36;
        const leafWidth = Math.sin(u * Math.PI) * (0.065 * (1 - frac * 0.2));
        const lx = side * u * span;
        const ly = u * span * pitch - u * u * 0.12;
        const lz = Math.sin(u * 3.1 + p) * 0.12 + yaw * u * 0.28;

        for (let w = -2; w <= 2; w++) {
          const v = w / 2;
          const px = stemX + lx;
          const py = stemY + ly + v * leafWidth;
          const pz = stemZ + lz + v * leafWidth * 0.55;
          const ridge = 1 - Math.abs(v) * 0.3;
          pts.push({ x: px, y: py, z: pz, weight: 0.92 * ridge });
        }
      }
    }
  }

  // Subtle floating spore stipple around the specimen (deterministic)
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996;
    const r = 0.55 + ((i * 37) % 100) / 220;
    const y = -0.82 + ((i * 53) % 100) / 62;
    pts.push({
      x: Math.cos(a) * r,
      y,
      z: Math.sin(a) * r,
      weight: 0.22,
    });
  }

  // Crown botanical bloom / spore cluster at tip
  const tipT = 0.96;
  const cx = Math.sin(tipT * 2.2) * 0.16 - 0.05;
  const cy = 0.9 - tipT * 1.65;
  const cz = Math.cos(tipT * 1.7) * 0.08;
  for (let petal = 0; petal < 6; petal++) {
    const baseAngle = (petal / 6) * Math.PI * 2;
    for (let r = 0; r <= 18; r++) {
      const u = r / 18;
      const radius = u * 0.34;
      const cup = Math.sin(u * Math.PI * 0.85) * 0.16;
      const width = Math.sin(u * Math.PI) * 0.09;
      for (let k = -2; k <= 2; k++) {
        const perp = (k / 2) * width;
        const px = cx + Math.cos(baseAngle) * radius - Math.sin(baseAngle) * perp;
        const pz = cz + Math.sin(baseAngle) * radius + Math.cos(baseAngle) * perp;
        const py = cy - cup;
        pts.push({ x: px, y: py, z: pz, weight: 1.0 - Math.abs(k) * 0.12 });
      }
    }
  }

  return pts;
}

function renderFrame(cloud: Pt[], angleRad: number): string[] {
  const zBuf = new Float32Array(WIDTH * HEIGHT).fill(-999);
  const valBuf = new Float32Array(WIDTH * HEIGHT).fill(0);

  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  // Slight 14deg tilt for natural herbarium perspective
  const tilt = 0.24;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  // Light direction from upper-left front
  const lx = -0.45;
  const ly = -0.55;
  const lz = 0.7;

  for (const pt of cloud) {
    const rx = pt.x * cosA - pt.z * sinA;
    const rz0 = pt.x * sinA + pt.z * cosA;
    const ry = pt.y * cosT - rz0 * sinT;
    const rz = pt.y * sinT + rz0 * cosT;

    const persp = 2.5 / (2.5 - rz * 0.65);
    const sx = Math.round((rx * persp * 0.58 + 0.5) * (WIDTH - 1));
    const sy = Math.round((ry * persp * 0.46 + 0.52) * (HEIGHT - 1));

    if (sx < 0 || sx >= WIDTH || sy < 0 || sy >= HEIGHT) continue;
    const idx = sy * WIDTH + sx;

    // Approximate surface lighting from position + depth
    const normDot = Math.max(0.15, (rx * lx + ry * ly + (rz + 0.6) * lz) * 0.65 + 0.45);
    const depthShade = Math.max(0.25, Math.min(1, (rz + 1.0) * 0.55));
    const intensity = Math.min(1, pt.weight * normDot * depthShade);

    if (rz > zBuf[idx]) {
      zBuf[idx] = rz;
      valBuf[idx] = intensity;
    } else if (Math.abs(rz - zBuf[idx]) < 0.08) {
      valBuf[idx] = Math.max(valBuf[idx], intensity);
    }
  }

  const lines: string[] = [];
  for (let y = 0; y < HEIGHT; y++) {
    let row = "";
    for (let x = 0; x < WIDTH; x++) {
      const v = valBuf[y * WIDTH + x];
      if (v <= 0.02) {
        row += " ";
      } else {
        const q = Math.min(RAMP.length - 1, Math.max(1, Math.round(v * (RAMP.length - 1))));
        row += RAMP[q];
      }
    }
    lines.push(row.trimEnd());
  }
  return lines;
}

function main(): void {
  const cloud = buildSpecimenCloud();
  const frames: string[][] = [];
  for (let f = 0; f < FRAMES; f++) {
    const angle = (f / FRAMES) * Math.PI * 2;
    frames.push(renderFrame(cloud, angle));
  }

  const jsonPath = path.resolve(process.cwd(), "public/specimen.json");
  fs.writeFileSync(jsonPath, JSON.stringify(frames), "utf8");

  const outPath = path.resolve(process.cwd(), "src/content/specimen.ts");
  const content = [
    "// Auto-generated 24-frame rotating ASCII botanical specimen.",
    "// Full 24-frame dataset lives in public/specimen.json to keep initial client JS <= 180KB gz.",
    `export const SPECIMEN_FRAME_COUNT = ${FRAMES};`,
    `export const SPECIMEN_WIDTH = ${WIDTH};`,
    `export const SPECIMEN_HEIGHT = ${HEIGHT};`,
    `export const SPECIMEN_INITIAL_FRAME: readonly string[] = ${JSON.stringify(frames[0])};`,
    "",
  ].join("\n");

  fs.writeFileSync(outPath, content, "utf8");
  console.log(`Generated ${FRAMES} specimen frames -> public/specimen.json & src/content/specimen.ts`);
}

main();
