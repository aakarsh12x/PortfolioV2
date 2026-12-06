"use client";

import { useState } from "react";
import { PROJECTS } from "@/content/projects";
import { SectionHeader } from "./SectionHeader";

interface PlaygroundProps {
  onPlantFlower?: (normalizedX: number) => void;
  onPulseWind?: () => void;
}

const DENSITY_STEPS = [0.6, 1.0, 1.35] as const;

export function Playground({ onPlantFlower, onPulseWind }: PlaygroundProps) {
  const [plantedCols, setPlantedCols] = useState<number[]>([]);
  const [gustCount, setGustCount] = useState(0);
  const [densityIdx, setDensityIdx] = useState(1);
  const [plateIdx, setPlateIdx] = useState(0);

  const handlePlant = () => {
    const normX = 0.14 + ((plantedCols.length * 0.21 + 0.11) % 0.72);
    setPlantedCols((prev) => [...prev.slice(-11), Math.round(normX * 16)]);
    onPlantFlower?.(normX);
    window.dispatchEvent(new CustomEvent("eco:plant", { detail: normX }));
  };

  const handleWindStep = () => {
    const nextIdx = (densityIdx + 1) % DENSITY_STEPS.length;
    setDensityIdx(nextIdx);
    setGustCount((c) => c + 1);
    onPulseWind?.();
    window.dispatchEvent(
      new CustomEvent("eco:density", { detail: DENSITY_STEPS[nextIdx] })
    );
    window.dispatchEvent(new Event("eco:gust"));
  };

  const handleCyclePlate = () => {
    setPlateIdx((i) => (i + 1) % PROJECTS.length);
  };

  const soilStrip = Array.from({ length: 16 }, (_, idx) =>
    plantedCols.includes(idx) ? "*" : "_"
  ).join("");

  const activeProj = PROJECTS[plateIdx];

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="content-col"
      style={{
        paddingTop: "calc(12 * var(--cell-h))",
        paddingBottom: "calc(12 * var(--cell-h))",
      }}
    >
      <SectionHeader
        index="03"
        label="PLAYGROUND"
        countLabel="3 instruments"
        headingId="playground-heading"
        title={
          <>
            Field <em>Playground</em>
          </>
        }
      />

      {/* Strip of 3 tiles separated strictly by dashed hairlines (no cards, no blur) */}
      <div
        className="section-scrim grid grid-cols-1 md:grid-cols-3"
        style={
          {
            "--scrim-x": "50%",
            "--scrim-y": "50%",
          } as React.CSSProperties
        }
      >
        {/* Tile 1: Flower Planter */}
        <div
          className="flex flex-col justify-between pb-[calc(3*var(--cell-h))] md:pb-0 md:pr-[calc(4*var(--cell-w))]"
          style={{ minHeight: "calc(12 * var(--cell-h))" }}
        >
          <span
            data-ascii-avoid="true"
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            01 // FLOWER PLANTER
          </span>

          <div
            data-ascii-avoid="true"
            className="my-[calc(2*var(--cell-h))]"
          >
            <button
              type="button"
              onClick={handlePlant}
              className="mono-body cursor-pointer border bg-transparent transition-colors duration-120 hover:border-[var(--bloom)] hover:text-[var(--bloom)] focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
                padding: "calc(1 * var(--cell-h)) calc(2 * var(--cell-w))",
              }}
            >
              [ + Plant Seed ]
            </button>
          </div>

          <div
            data-ascii-avoid="true"
            className="mono-body flex items-center justify-between gap-2"
            style={{ color: "var(--text-dim)" }}
          >
            <span>{soilStrip}</span>
            <span className="text-[var(--text)]">{plantedCols.length} planted</span>
          </div>
        </div>

        {/* Tile 2: Wind & Density Tuner (separated by hairline) */}
        <div className="relative flex flex-col justify-between py-[calc(3*var(--cell-h))] md:px-[calc(4*var(--cell-w))] md:py-0" style={{ minHeight: "calc(12 * var(--cell-h))" }}>
          <div className="hairline-dashed absolute left-0 right-0 top-0 md:hidden" aria-hidden="true" />
          <div className="hairline-dashed-v absolute bottom-0 left-0 top-0 hidden md:block" aria-hidden="true" />

          <span
            data-ascii-avoid="true"
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            02 // WIND TUNER
          </span>

          <div
            data-ascii-avoid="true"
            className="my-[calc(2*var(--cell-h))]"
          >
            <button
              type="button"
              onClick={handleWindStep}
              className="mono-body cursor-pointer border bg-transparent transition-colors duration-120 hover:border-[var(--bloom)] hover:text-[var(--bloom)] focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
                padding: "calc(1 * var(--cell-h)) calc(2 * var(--cell-w))",
              }}
            >
              [ ~ Trigger Gust ]
            </button>
          </div>

          <div
            data-ascii-avoid="true"
            className="mono-body flex items-center justify-between gap-2"
            style={{ color: "var(--text-dim)" }}
          >
            <span>DENSITY {DENSITY_STEPS[densityIdx].toFixed(1)}X</span>
            <span className="text-[var(--text)]">{gustCount} gusts</span>
          </div>
        </div>

        {/* Tile 3: Dither Previewer */}
        <div className="relative flex flex-col justify-between pt-[calc(3*var(--cell-h))] md:pl-[calc(4*var(--cell-w))] md:pt-0" style={{ minHeight: "calc(12 * var(--cell-h))" }}>
          <div className="hairline-dashed absolute left-0 right-0 top-0 md:hidden" aria-hidden="true" />
          <div className="hairline-dashed-v absolute bottom-0 left-0 top-0 hidden md:block" aria-hidden="true" />

          <span
            data-ascii-avoid="true"
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            03 // DITHER PREVIEWER
          </span>

          <div
            data-ascii-avoid="true"
            className="my-[calc(2*var(--cell-h))]"
          >
            <button
              type="button"
              onClick={handleCyclePlate}
              className="mono-body cursor-pointer border bg-transparent transition-colors duration-120 hover:border-[var(--bloom)] hover:text-[var(--bloom)] focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
                padding: "calc(1 * var(--cell-h)) calc(2 * var(--cell-w))",
              }}
            >
              [ -&gt; Cycle Plate ]
            </button>
          </div>

          <div
            data-ascii-avoid="true"
            className="mono-body flex items-center justify-between gap-2"
            style={{ color: "var(--text-dim)" }}
          >
            <span>Preview {String(plateIdx + 1).padStart(2, "0")}</span>
            <span className="text-[var(--text)]">{activeProj.ditherMode}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
