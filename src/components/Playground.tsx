"use client";

import { useState } from "react";

interface PlaygroundProps {
  onPlantFlower?: (normalizedX: number) => void;
  onPulseWind?: () => void;
}

export function Playground({ onPlantFlower, onPulseWind }: PlaygroundProps) {
  const [plantedCount, setPlantedCount] = useState(0);
  const [gustCount, setGustCount] = useState(0);
  const [glyphIndex, setGlyphIndex] = useState(0);

  const glyphPreviewSamples = [
    " .:-=+*#%@",
    " ·.:;*❀✿⚘",
    " ░▒▓█▓▒░ ",
  ];

  const handlePlant = () => {
    const x = 0.1 + ((plantedCount * 0.23 + 0.17) % 0.8);
    setPlantedCount((c) => c + 1);
    onPlantFlower?.(x);
  };

  const handleGust = () => {
    setGustCount((c) => c + 1);
    onPulseWind?.();
  };

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div
        className="mb-10 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end"
        style={{ borderColor: "var(--hairline)" }}
      >
        <h2
          id="playground-heading"
          className="font-serif-display text-4xl text-[var(--text)] sm:text-5xl"
        >
          Playground
        </h2>
        <p
          className="font-mono-ui text-xs uppercase tracking-[0.12em]"
          style={{ color: "var(--text-dim)" }}
        >
          LIVE ECOSYSTEM INSTRUMENTS
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="editorial-surface flex flex-col justify-between p-5">
          <div>
            <div
              className="font-mono-ui mb-2 text-xs uppercase tracking-[0.12em]"
              style={{ color: "var(--bloom)" }}
            >
              FLOWER PLANTER
            </div>
            <p
              className="font-mono-ui text-xs leading-relaxed"
              style={{ color: "var(--text-dim)" }}
            >
              Seed a new ASCII blossom directly into the bottom-edge garden
              buffer.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePlant}
              className="font-mono-ui cursor-pointer border px-3 py-1.5 text-xs uppercase tracking-[0.08em] transition-colors hover:border-[var(--bloom)] hover:text-[var(--bloom-hi)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
              }}
            >
              [ + Plant Flower ]
            </button>
            <span
              className="font-mono-ui text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              {plantedCount} planted
            </span>
          </div>
        </div>

        <div className="editorial-surface flex flex-col justify-between p-5">
          <div>
            <div
              className="font-mono-ui mb-2 text-xs uppercase tracking-[0.12em]"
              style={{ color: "var(--leaf-b)" }}
            >
              WIND IMPULSE
            </div>
            <p
              className="font-mono-ui text-xs leading-relaxed"
              style={{ color: "var(--text-dim)" }}
            >
              Send a lateral simplex gust across stems, fronds, and flight paths.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={handleGust}
              className="font-mono-ui cursor-pointer border px-3 py-1.5 text-xs uppercase tracking-[0.08em] transition-colors hover:border-[var(--leaf-b)] hover:text-[var(--leaf-b)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
              }}
            >
              [ ~ Trigger Gust ]
            </button>
            <span
              className="font-mono-ui text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              {gustCount} gusts
            </span>
          </div>
        </div>

        <div className="editorial-surface flex flex-col justify-between p-5">
          <div>
            <div
              className="font-mono-ui mb-2 text-xs uppercase tracking-[0.12em]"
              style={{ color: "var(--stem)" }}
            >
              GLYPH DENSITY RAMP
            </div>
            <pre
              className="font-mono-ui mt-3 overflow-hidden border px-3 py-2 text-xs tracking-[0.18em]"
              style={{
                borderColor: "var(--hairline)",
                backgroundColor: "rgba(0,0,0,0.72)",
                color: "var(--text)",
              }}
            >
              {glyphPreviewSamples[glyphIndex]}
            </pre>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setGlyphIndex((i) => (i + 1) % glyphPreviewSamples.length)
              }
              className="font-mono-ui cursor-pointer border px-3 py-1.5 text-xs uppercase tracking-[0.08em] transition-colors hover:border-[var(--stem)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
              }}
            >
              [ Cycle Ramp ]
            </button>
            <span
              className="font-mono-ui text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              {glyphIndex + 1}/{glyphPreviewSamples.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

