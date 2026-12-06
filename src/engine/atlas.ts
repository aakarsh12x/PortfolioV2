// Pre-rendered offscreen glyph atlas batched strictly into <= 16 color buckets:
//   Wings:       0..4 (5 buckets: --wing-a -> --wing-b -> --wing-c)
//   Foliage:     5..8 (4 buckets: deep leaf -> --leaf-a -> mid -> --leaf-b)
//   Blooms:      9..11 (3 buckets: bud -> --bloom -> --bloom-hi)
//   Text/Stem:  12..13 (2 buckets: --text-dim, --stem)
//   Trails/Dust:14..15 (2 buckets: --wing-a tint, --text ivory)
// All opacity fades use ctx.globalAlpha; zero per-glyph fillText in render loop.

export const BUCKET_COUNT = 16;

export const BUCKET = {
  WING_0: 0,
  WING_1: 1,
  WING_2: 2,
  WING_3: 3,
  WING_4: 4,
  LEAF_DEEP: 5,
  LEAF_A: 6,
  LEAF_MID: 7,
  LEAF_B: 8,
  BLOOM_BUD: 9,
  BLOOM: 10,
  BLOOM_HI: 11,
  DIM: 12,
  STEM: 13,
  TRAIL_TEAL: 14,
  TRAIL_IVORY: 15,
} as const;

export const BUCKET_COLORS: readonly string[] = [
  "#D96B27", // 0: burnt monarch orange (outer wing margin)
  "#E8833A", // 1: warm amber-orange
  "#F29F58", // 2: mid tangerine
  "#F6B87A", // 3: warm apricot
  "#F4CBA0", // 4: golden peach (--bloom-hi inner wing shimmer)
  "#2F523E", // 5: foliage deep
  "#4F7F63", // 6: --leaf-a
  "#669376", // 7: foliage mid
  "#7FA88A", // 8: --leaf-b
  "#C78294", // 9: bloom bud
  "#E9A8B6", // 10: --bloom
  "#F4CBA0", // 11: --bloom-hi
  "#8A8A85", // 12: --text-dim
  "#BDB8AC", // 13: --stem
  "#F29F58", // 14: trail warm amber
  "#EDEAE3", // 15: trail ivory
];

// Relative sRGB luminance of each color bucket (pre-computed once for G7 readability cap)
export const BUCKET_LUMA: readonly number[] = BUCKET_COLORS.map((hex) => {
  const n = parseInt(hex.slice(1), 16);
  const srgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
});

// Index 0 is reserved for empty cell; indices 1..N map strictly to native Departure Mono glyphs.
// Flowers come from geometric/ASCII crowns in garden.ts; sparkles use · and +.
export const GLYPHS: readonly string[] = [
  " ", // 0 empty
  ".", // 1
  ",", // 2
  ":", // 3
  ";", // 4
  "-", // 5
  "=", // 6
  "+", // 7
  "*", // 8
  "x", // 9
  "X", // 10
  "8", // 11
  "S", // 12
  "%", // 13
  "#", // 14
  "@", // 15
  "0", // 16
  "/", // 17
  "\\", // 18
  "|", // 19
  ")", // 20
  "(", // 21
  "~", // 22
  "^", // 23
  "·", // 24
  "v", // 25
  "o", // 26
  "O", // 27
  "'", // 28
  "`", // 29
  "{", // 30
  "}", // 31
  "<", // 32
  ">", // 33
  "Y", // 34
  "V", // 35
  "w", // 36
  "\"", // 37
  "_", // 38
];

const GLYPH_MAP = new Map<string, number>();
for (let i = 1; i < GLYPHS.length; i++) {
  if (!GLYPH_MAP.has(GLYPHS[i])) {
    GLYPH_MAP.set(GLYPHS[i], i);
  }
}

export function glyphId(ch: string): number {
  return GLYPH_MAP.get(ch) ?? 0;
}

export function measureMonoAspectRatio(fontFamily: string): number {
  if (typeof document === "undefined") return 0.636;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!ctx) return 0.636;
  ctx.font = `400 24px ${fontFamily}`;
  const m = ctx.measureText("M").width;
  c.width = 0;
  c.height = 0;
  return m > 4 ? m / 24 : 0.636;
}

export function buildInkSortedRamp(
  chars: readonly string[],
  fontFamily: string
): number[] {
  if (typeof document === "undefined") {
    return chars.map((ch) => glyphId(ch));
  }
  const c = document.createElement("canvas");
  const size = 24;
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return chars.map((ch) => glyphId(ch));

  const scored: { id: number; ink: number }[] = [];
  for (let i = 0; i < chars.length; i++) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#ffffff";
    ctx.font = `400 18px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(chars[i], size * 0.5, size * 0.5);
    const data = ctx.getImageData(0, 0, size, size).data;
    let sum = 0;
    for (let p = 3; p < data.length; p += 4) sum += data[p];
    scored.push({ id: glyphId(chars[i]), ink: sum });
  }
  c.width = 0;
  c.height = 0;
  scored.sort((a, b) => a.ink - b.ink);
  return scored.map((s) => s.id);
}

export interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  cellW: number;
  cellH: number;
  dpr: number;
  strideX: number;
  strideY: number;
  destroy: () => void;
}

export function createGlyphAtlas(
  cellW: number,
  cellH: number,
  dpr: number,
  fontFamily: string
): GlyphAtlas {
  const canvas = document.createElement("canvas");
  const strideX = Math.max(1, Math.round(cellW * dpr));
  const strideY = Math.max(1, Math.round(cellH * dpr));

  canvas.width = GLYPHS.length * strideX;
  canvas.height = BUCKET_COUNT * strideY;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fontSize = Math.max(6, Math.round(cellH * 0.94 * dpr));
    ctx.font = `500 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let b = 0; b < BUCKET_COUNT; b++) {
      ctx.fillStyle = BUCKET_COLORS[b];
      const cy = b * strideY + strideY * 0.52;
      for (let g = 1; g < GLYPHS.length; g++) {
        const cx = g * strideX + strideX * 0.5;
        ctx.fillText(GLYPHS[g], cx, cy);
      }
    }
  }

  return {
    canvas,
    cellW,
    cellH,
    dpr,
    strideX,
    strideY,
    destroy: () => {
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
