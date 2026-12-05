"use client";

import { useState } from "react";

interface PlaygroundProps {
  onPlantFlower?: (normalizedX: number) => void;
  onPulseWind?: () => void;
  onPulseAttractor?: (normalizedX: number, normalizedY: number) => void;
}

const WING_FRAMES = [
  " (~/v\\~)\n (Oo|oO)\n  \\=*:= /",
  "  (\\v/)\n  {o|o}\n   \\*:*/",
  "   (^)\n   |}\n   :/",
] as const;

export function Playground({
  onPlantFlower,
  onPulseWind,
  onPulseAttractor,
}: PlaygroundProps) {
  const [plantedCols, setPlantedCols] = useState<number[]>([]);
  const [gustCount, setGustCount] = useState(0);
  const [wingIdx, setWingIdx] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);

  const handleStripClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX =
      rect.width > 0
        ? Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / rect.width))
        : 0.5;
    setPlantedCols((prev) => [...prev.slice(-11), Math.round(normX * 22)]);
    onPlantFlower?.(normX);
    window.dispatchEvent(new CustomEvent("eco:plant", { detail: normX }));
  };

  const handleKeyboardPlant = () => {
    const normX = 0.12 + ((plantedCols.length * 0.19 + 0.15) % 0.76);
    setPlantedCols((prev) => [...prev.slice(-11), Math.round(normX * 22)]);
    onPlantFlower?.(normX);
    window.dispatchEvent(new CustomEvent("eco:plant", { detail: normX }));
  };

  const handleGust = () => {
    setGustCount((c) => c + 1);
    onPulseWind?.();
    window.dispatchEvent(new Event("eco:gust"));
  };

  const handleWingPulse = () => {
    setWingIdx((i) => (i + 1) % WING_FRAMES.length);
    setPulseCount((c) => c + 1);
    onPulseAttractor?.(0.5, 0.52);
    window.dispatchEvent(
      new CustomEvent("eco:attractor", { detail: { x: 0.5, y: 0.52 } })
    );
  };

  const plotLine = Array.from({ length: 24 }, (_, idx) =>
    plantedCols.includes(idx) ? (idx % 2 === 0 ? "❀" : "✿") : "_"
  ).join("");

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
              Click along the soil bed below to seed a live blossom at that X
              position in the bottom garden.
            </p>
            <button
              type="button"
              onClick={handleStripClick}
              aria-label="Soil bed: click anywhere to plant a flower in the live garden"
              className="font-mono-ui mt-4 w-full cursor-crosshair border px-3 py-2 text-left text-xs tracking-[0.12em] transition-colors hover:border-[var(--bloom)]"
              style={{
                borderColor: "var(--hairline)",
                backgroundColor: "rgba(0,0,0,0.75)",
                color: "var(--bloom-hi)",
              }}
            >
              {plotLine}
            </button>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={handleKeyboardPlant}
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
              {plantedCols.length} planted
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
              Inject a decaying lateral simplex gust into stems, recursive
              ferns, and blossoms.
            </p>
            <pre
              aria-hidden="true"
              className="font-mono-ui mt-4 border px-3 py-2 text-xs leading-[1.2]"
              style={{
                borderColor: "var(--hairline)",
                backgroundColor: "rgba(0,0,0,0.75)",
                color: "var(--leaf-b)",
              }}
            >
              {"~~~  ~  ~~~~   ~~  ~\n   /  /   /   /   /"}
            </pre>
          </div>
          <div className="mt-5 flex items-center justify-between">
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
              style={{ color: "var(--wing-a)" }}
            >
              WINGBEAT &amp; ATTRACTOR
            </div>
            <pre
              aria-label="Butterfly wingbeat sprite preview"
              className="font-mono-ui mt-3 border px-3 py-2 text-xs leading-[1.2]"
              style={{
                borderColor: "var(--hairline)",
                backgroundColor: "rgba(0,0,0,0.75)",
                color: "var(--wing-a)",
              }}
            >
              {WING_FRAMES[wingIdx]}
            </pre>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={handleWingPulse}
              className="font-mono-ui cursor-pointer border px-3 py-1.5 text-xs uppercase tracking-[0.08em] transition-colors hover:border-[var(--wing-a)] hover:text-[var(--wing-a)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
              }}
            >
              [ ✦ Beckon Wing ]
            </button>
            <span
              className="font-mono-ui text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              {pulseCount} pulses
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
