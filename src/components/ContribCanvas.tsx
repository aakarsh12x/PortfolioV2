"use client";

import { useEffect, useRef, useState } from "react";
import {
  BUCKET,
  createGlyphAtlas,
  glyphId,
  type GlyphAtlas,
} from "@/engine/atlas";

interface ContribDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContribDataset {
  source: "github" | "sample";
  totalContributions: number;
  weeks: ContribDay[][];
}

const STAGE_MAP: readonly {
  glyph: number;
  bucket: number;
  alpha: number;
}[] = [
  { glyph: glyphId("·"), bucket: BUCKET.DIM, alpha: 0.34 },
  { glyph: glyphId(","), bucket: BUCKET.LEAF_A, alpha: 0.7 },
  { glyph: glyphId("v"), bucket: BUCKET.LEAF_B, alpha: 0.86 },
  { glyph: glyphId("Y"), bucket: BUCKET.LEAF_B, alpha: 0.96 },
  { glyph: glyphId("*"), bucket: BUCKET.BLOOM_HI, alpha: 1.0 },
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatShortDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return `${MONTHS[mIdx]} ${Number(parts[2])}`;
}

const COLS = 52;
const ROWS = 7;

const EMPTY_DATASET: ContribDataset = {
  source: "sample",
  totalContributions: 0,
  weeks: Array.from({ length: COLS }, () =>
    Array.from({ length: ROWS }, () => ({
      date: "2026-01-01",
      count: 0,
      level: 0 as const,
    }))
  ),
};

export function ContribCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contrib, setContrib] = useState<ContribDataset>(EMPTY_DATASET);
  const [hoveredCell, setHoveredCell] = useState<{
    w: number;
    d: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/contrib.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ContribDataset | null) => {
        if (active && data?.weeks?.length) {
          setContrib(data);
        }
      })
      .catch(() => {
        // Keep empty fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let destroyed = false;
    let atlas: GlyphAtlas | null = null;

    const drawGrid = () => {
      if (destroyed) return;
      const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      const rootCs = getComputedStyle(document.documentElement);
      const cellW = Math.max(6, Math.round(parseFloat(rootCs.getPropertyValue("--cell-w")) || 6));
      const cellH = Math.max(10, Math.round(parseFloat(rootCs.getPropertyValue("--cell-h")) || 11));
      const fontVar = rootCs.getPropertyValue("--font-mono").trim();
      const monoFamily = fontVar ? `${fontVar}, monospace` : '"Departure Mono", monospace';

      const w = COLS * cellW;
      const h = ROWS * cellH;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = "100%";
      canvas.style.maxWidth = `${w}px`;
      canvas.style.height = "auto";
      canvas.style.aspectRatio = `${w} / ${h}`;

      atlas?.destroy();
      atlas = createGlyphAtlas(cellW, cellH, dpr, monoFamily);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cw = Math.round(cellW * dpr);
      const ch = Math.round(cellH * dpr);

      for (let c = 0; c < COLS; c++) {
        const week = contrib.weeks[c];
        if (!week) continue;
        for (let r = 0; r < ROWS; r++) {
          const day = week[r];
          if (!day) continue;
          const isActive =
            hoveredCell !== null && hoveredCell.w === c && hoveredCell.d === r;
          const st = STAGE_MAP[day.level] ?? STAGE_MAP[0];
          const bucket = isActive ? BUCKET.BLOOM : st.bucket;
          ctx.globalAlpha = isActive ? 1 : st.alpha;
          ctx.drawImage(
            atlas.canvas,
            st.glyph * atlas.strideX,
            bucket * atlas.strideY,
            atlas.strideX,
            atlas.strideY,
            c * cw,
            r * ch,
            cw,
            ch
          );
        }
      }
      ctx.globalAlpha = 1;
    };

    drawGrid();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(drawGrid);
    }
    window.addEventListener("resize", drawGrid);

    return () => {
      destroyed = true;
      window.removeEventListener("resize", drawGrid);
      atlas?.destroy();
    };
  }, [hoveredCell, contrib]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const c = Math.max(
      0,
      Math.min(COLS - 1, Math.floor(((e.clientX - rect.left) / rect.width) * COLS))
    );
    const d = Math.max(
      0,
      Math.min(ROWS - 1, Math.floor(((e.clientY - rect.top) / rect.height) * ROWS))
    );
    setHoveredCell({ w: c, d });
  };

  const activeDay =
    hoveredCell && contrib.weeks[hoveredCell.w]?.[hoveredCell.d]
      ? contrib.weeks[hoveredCell.w][hoveredCell.d]
      : null;

  const tooltipText = activeDay
    ? contrib.source === "github"
      ? `${activeDay.count} ${activeDay.count === 1 ? "contribution" : "contributions"} · ${formatShortDate(activeDay.date)}`
      : `sample · ${formatShortDate(activeDay.date)}`
    : null;

  return (
    <div>
      <div
        data-ascii-avoid="true"
        className="mb-[calc(1*var(--cell-h))] flex items-center justify-between gap-2"
      >
        <span className="mono-micro" style={{ color: "var(--text-dim)" }}>
          CONTRIBUTION GARDEN // 52×7
        </span>
        <span className="mono-micro" style={{ color: "var(--text-dim)" }}>
          {contrib.source === "sample"
            ? "sample"
            : `${contrib.totalContributions} / yr`}
        </span>
      </div>

      <div
        data-ascii-avoid="true"
        className="relative border p-[calc(2*var(--cell-h))_calc(2*var(--cell-w))]"
        style={{
          borderColor: "var(--hairline)",
          backgroundColor: "rgba(0, 0, 0, 0.52)",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label={`52-week contribution garden grid (${contrib.source})`}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoveredCell(null)}
          onFocus={() => setHoveredCell({ w: 51, d: 3 })}
          onBlur={() => setHoveredCell(null)}
          onKeyDown={(e) => {
            if (!hoveredCell) return;
            if (e.key === "ArrowRight") {
              e.preventDefault();
              setHoveredCell({ w: Math.min(COLS - 1, hoveredCell.w + 1), d: hoveredCell.d });
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setHoveredCell({ w: Math.max(0, hoveredCell.w - 1), d: hoveredCell.d });
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setHoveredCell({ w: hoveredCell.w, d: Math.min(ROWS - 1, hoveredCell.d + 1) });
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHoveredCell({ w: hoveredCell.w, d: Math.max(0, hoveredCell.d - 1) });
            }
          }}
          className="block cursor-crosshair"
        />
      </div>

      <div
        data-ascii-avoid="true"
        className="mono-micro mt-[calc(1*var(--cell-h))] flex items-center justify-between gap-2"
        style={{ color: "var(--text-dim)" }}
      >
        <span aria-live="polite" className="text-[var(--text)]">
          {tooltipText ?? "· -> , -> v -> Y -> *"}
        </span>
        <span>52W</span>
      </div>
    </div>
  );
}

