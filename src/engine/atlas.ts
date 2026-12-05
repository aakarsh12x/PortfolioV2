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
  "#5EEAD4", // 0: wing-a
  "#7DD6E8", // 1: wing-a -> wing-b
  "#A78BFA", // 2: wing-b
  "#D39AE7", // 3: wing-b -> wing-c
  "#F9A8D4", // 4: wing-c
  "#345944", // 5: foliage deep
  "#4F7F63", // 6: --leaf-a
  "#669376", // 7: foliage mid
  "#7FA88A", // 8: --leaf-b
  "#C78294", // 9: bloom bud
  "#E9A8B6", // 10: --bloom
  "#F4CBA0", // 11: --bloom-hi
  "#8A8A85", // 12: --text-dim
  "#BDB8AC", // 13: --stem
  "#5EEAD4", // 14: trail teal
  "#EDEAE3", // 15: trail ivory
];

// Index 0 is reserved for empty cell; indices 1..N map to glyph characters.
export const GLYPHS: readonly string[] = [
  " ", // 0 empty
  "/", // 1
  "\\", // 2
  "|", // 3
  ")", // 4
  "(", // 5
  "~", // 6
  "^", // 7
  ",", // 8
  ".", // 9
  ":", // 10
  "-", // 11
  "=", // 12
  "+", // 13
  "*", // 14
  "#", // 15
  "%", // 16
  "@", // 17
  "·", // 18
  "✦", // 19
  "❀", // 20
  "✿", // 21
  "⚘", // 22
  "_", // 23
  "`", // 24
  "'", // 25
  "v", // 26
  "w", // 27
  "V", // 28
  "W", // 29
  "M", // 30
  "Y", // 31
  "o", // 32
  "O", // 33
  "(", // 34 alias if needed
  "{", // 35
  "}", // 36
  "<", // 37
  ">", // 38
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
  const strideX = Math.ceil(cellW * dpr);
  const strideY = Math.ceil(cellH * dpr);

  canvas.width = GLYPHS.length * strideX;
  canvas.height = BUCKET_COUNT * strideY;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fontSize = Math.max(9, Math.round(cellH * 0.72 * dpr));
    ctx.font = `400 ${fontSize}px ${fontFamily}`;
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

