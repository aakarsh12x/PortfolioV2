// Pre-rendered meadow glyphs in 16 color buckets.
// All opacity fades use ctx.globalAlpha; zero per-glyph fillText in render loop.

export const BUCKET_COUNT = 16;

export const BUCKET = {
  DRAGONFLY: 0,
  LILAC: 1,
  APRICOT: 2,
  CORAL: 3,
  PRIMROSE: 4,
  LEAF_DEEP: 5,
  LEAF_A: 6,
  LEAF_MID: 7,
  LEAF_B: 8,
  BLOOM_BUD: 9,
  BLOOM: 10,
  BLOOM_HI: 11,
  DIM: 12,
  STEM: 13,
  TRAIL_AMBER: 14,
  TRAIL_IVORY: 15,
} as const;

export const BUCKET_COLORS: readonly string[] = [
  "#ECAA6E", // dragonfly
  "#E3C0FF", // lilac
  "#FFAE65", // apricot
  "#FF957E", // coral
  "#FFF09A", // primrose
  "#42578F", // foliage deep
  "#6181B7",
  "#87A9D9",
  "#AFD6F6",
  "#E795AF", // bloom bud
  "#FFB7CE", // bloom
  "#FFE2A5", // bloom highlight
  "#878FB3",
  "#D4C9AE", // stem
  "#FFC776", // trail amber
  "#FFFDE7", // trail ivory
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
