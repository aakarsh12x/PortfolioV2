"use client";

import { useEffect, useState } from "react";
import { fontDisplay, fontLabel, fontMono } from "@/app/fonts-v4";

const SIZES = [12, 14, 16, 24, 48, 120] as const;

const COVERAGE_GROUPS = [
  {
    name: "Box Drawing",
    glyphs: ["┌", "┐", "└", "┘", "─", "│", "┤", "├"],
  },
  {
    name: "Blocks",
    glyphs: ["▀", "▄", "█", "░", "▒", "▓"],
  },
  {
    name: "ASCII & Ramp",
    glyphs: [
      ".",
      ":",
      "-",
      "=",
      "+",
      "*",
      "#",
      "%",
      "@",
      "/",
      "\\",
      "|",
      "(",
      ")",
      "~",
      "^",
      "·",
    ],
  },
] as const;

interface GlyphResult {
  glyph: string;
  group: string;
  ok: boolean;
  reason: string;
  widthPx: number;
}

function getFontFamilyName(el: HTMLElement): string {
  const computed = getComputedStyle(el).fontFamily;
  return computed.split(",")[0].trim().replace(/['"]/g, "");
}

function testGlyphCoverage(monoFamily: string): {
  results: GlyphResult[];
  advance14px: number;
} {
  const c1 = document.createElement("canvas");
  const c2 = document.createElement("canvas");
  c1.width = 48;
  c1.height = 48;
  c2.width = 48;
  c2.height = 48;
  const ctx1 = c1.getContext("2d", { willReadFrequently: true });
  const ctx2 = c2.getContext("2d", { willReadFrequently: true });

  const results: GlyphResult[] = [];
  if (!ctx1 || !ctx2) return { results, advance14px: 0 };

  const fontA = `24px "${monoFamily}", sans-serif`;
  const fontB = `24px "${monoFamily}", serif`;

  // Measure tofu baseline for missing glyph
  const renderSig = (ctx: CanvasRenderingContext2D, font: string, ch: string) => {
    ctx.clearRect(0, 0, 48, 48);
    ctx.font = font;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(ch, 6, 24);
    const data = ctx.getImageData(0, 0, 48, 48).data;
    let hash = 2166136261;
    let ink = 0;
    for (let i = 3; i < data.length; i += 4) {
      const a = data[i];
      if (a > 0) ink++;
      hash = Math.imul(hash ^ a, 16777619);
    }
    return { hash: hash >>> 0, ink, width: ctx.measureText(ch).width };
  };

  const tofuA = renderSig(ctx1, fontA, "\uFFFD");
  const missingA = renderSig(ctx1, fontA, "\uE0FF");

  ctx1.font = `14px "${monoFamily}", monospace`;
  const advance14px = ctx1.measureText("M").width;

  for (const grp of COVERAGE_GROUPS) {
    for (const g of grp.glyphs) {
      const sigA = renderSig(ctx1, fontA, g);
      const sigB = renderSig(ctx2, fontB, g);

      const widthMismatch = Math.abs(sigA.width - sigB.width) > 0.05;
      const pixelMismatch = sigA.hash !== sigB.hash;
      const matchesMissing =
        sigA.hash === missingA.hash || sigA.hash === tofuA.hash;
      const emptyInk = sigA.ink === 0;

      const ok = !widthMismatch && !pixelMismatch && !matchesMissing && !emptyInk;
      const reason = emptyInk
        ? "empty-ink"
        : matchesMissing
          ? "tofu"
          : widthMismatch || pixelMismatch
            ? "fallback-font"
            : "native";

      results.push({
        glyph: g,
        group: grp.name,
        ok,
        reason,
        widthPx: Number(sigA.width.toFixed(2)),
      });
    }
  }

  return { results, advance14px: Number(advance14px.toFixed(3)) };
}

export default function DevTypePage() {
  const [coverage, setCoverage] = useState<GlyphResult[]>([]);
  const [advance, setAdvance] = useState<number>(0);
  const [monoFamily, setMonoFamily] = useState<string>("");

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (!active) return;
      const probe = document.getElementById("mono-probe");
      if (!probe) return;
      const fam = getFontFamilyName(probe);
      setMonoFamily(fam);
      const { results, advance14px } = testGlyphCoverage(fam);
      setCoverage(results);
      setAdvance(advance14px);
    });
    return () => {
      active = false;
    };
  }, []);

  const missing = coverage.filter((c) => !c.ok);

  return (
    <div
      className={`${fontDisplay.variable} ${fontMono.variable} ${fontLabel.variable} min-h-screen bg-black px-6 py-10 text-[#EDEAE3]`}
    >
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="border-b border-[#1F1F1F] pb-4">
          <div
            id="mono-probe"
            className="text-xs uppercase tracking-[0.14em] text-[#8A8A85]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            STEP 0 // TYPE SPECIMEN GATE · MONO: {monoFamily || "loading"} · M-ADV@14PX: {advance}px · MISSING: {missing.length}
          </div>
        </header>

        {/* H1 "Aakarsh Singh" at 3 sizes */}
        <section className="space-y-6 border-b border-[#1F1F1F] pb-10">
          <h2
            className="text-xs uppercase tracking-[0.14em] text-[#8A8A85]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            H1 — GAMBETTA ITALIC (WGHT ~380) AT 3 SIZES
          </h2>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontStyle: "italic",
              fontWeight: 380,
              letterSpacing: "-0.03em",
              lineHeight: 0.9,
            }}
            className="space-y-4"
          >
            <div style={{ fontSize: "48px" }}>Aakarsh Singh</div>
            <div style={{ fontSize: "84px" }}>Aakarsh Singh</div>
            <div style={{ fontSize: "128px" }}>Aakarsh Singh</div>
          </div>
        </section>

        {/* Size Ramp for all 3 fonts */}
        <section className="space-y-8 border-b border-[#1F1F1F] pb-10">
          <div>
            <div
              className="mb-3 text-xs uppercase tracking-[0.14em] text-[#7FA88A]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              --font-display (Gambetta Variable Roman + Italic) · 12 / 14 / 16 / 24 / 48 / 120px
            </div>
            <div className="space-y-2" style={{ fontFamily: "var(--font-display)" }}>
              {SIZES.map((sz) => (
                <div key={`disp-${sz}`} className="flex items-baseline gap-4 overflow-hidden">
                  <span className="w-12 shrink-0 text-xs text-[#8A8A85]" style={{ fontFamily: "var(--font-mono)" }}>
                    {sz}px
                  </span>
                  <span style={{ fontSize: `${sz}px`, lineHeight: 1.05, fontWeight: 400 }}>
                    Systems &amp; <em>Botanical</em> 0123456789
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div
              className="mb-3 text-xs uppercase tracking-[0.14em] text-[#7FA88A]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              --font-mono (Departure Mono) · 12 / 14 / 16 / 24 / 48 / 120px
            </div>
            <div className="space-y-2" style={{ fontFamily: "var(--font-mono)" }}>
              {SIZES.map((sz) => (
                <div key={`mono-${sz}`} className="flex items-baseline gap-4 overflow-hidden">
                  <span className="w-12 shrink-0 text-xs text-[#8A8A85]">{sz}px</span>
                  <span style={{ fontSize: `${sz}px`, lineHeight: 1.15 }}>
                    REAL-TIME SYSTEMS // 0123456789
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div
              className="mb-3 text-xs uppercase tracking-[0.14em] text-[#7FA88A]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              --font-label (IM Fell English Italic) · 12 / 14 / 16 / 24 / 48 / 120px
            </div>
            <div
              className="space-y-2"
              style={{ fontFamily: "var(--font-label)", fontStyle: "italic" }}
            >
              {SIZES.map((sz) => (
                <div key={`lbl-${sz}`} className="flex items-baseline gap-4 overflow-hidden">
                  <span className="w-12 shrink-0 text-xs text-[#8A8A85]" style={{ fontFamily: "var(--font-mono)", fontStyle: "normal" }}>
                    {sz}px
                  </span>
                  <span style={{ fontSize: `${sz}px`, lineHeight: 1.1 }}>
                    Fig. 03 — Nodus realtimus
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Glyph Coverage Table */}
        <section className="space-y-4">
          <h2
            className="text-xs uppercase tracking-[0.14em] text-[#8A8A85]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            DEPARTURE MONO GLYPH COVERAGE MATRIX ({coverage.filter((c) => c.ok).length}/{coverage.length} NATIVE)
          </h2>
          <div
            id="coverage-table"
            className="grid grid-cols-4 gap-2 sm:grid-cols-8"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {coverage.map((c, idx) => (
              <div
                key={`${c.glyph}-${idx}`}
                data-glyph={c.glyph}
                data-ok={String(c.ok)}
                data-reason={c.reason}
                className="flex flex-col items-center border p-2 text-center"
                style={{
                  borderColor: c.ok ? "#1F1F1F" : "#E9A8B6",
                  backgroundColor: c.ok ? "rgba(10,10,10,0.8)" : "rgba(80,10,20,0.5)",
                }}
              >
                <span className="text-2xl leading-none text-[#EDEAE3]">{c.glyph}</span>
                <span className="mt-1 text-[10px] text-[#8A8A85]">
                  {c.ok ? `OK ${c.widthPx}` : c.reason}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
