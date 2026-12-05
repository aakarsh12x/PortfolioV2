"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_INFO } from "@/content/site";
import {
  SPECIMEN_FRAME_COUNT,
  SPECIMEN_INITIAL_FRAME,
} from "@/content/specimen";

export function AboutSpecimen() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [frames, setFrames] = useState<readonly (readonly string[])[]>([
    SPECIMEN_INITIAL_FRAME,
  ]);
  const dragStartRef = useRef<{ x: number; startFrame: number } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/specimen.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: string[][] | null) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setFrames(data);
        }
      })
      .catch(() => {
        // Keep initial frame if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const stepFrame = (delta: number) => {
    setFrameIndex(
      (prev) =>
        (prev + delta + SPECIMEN_FRAME_COUNT) % SPECIMEN_FRAME_COUNT
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, startFrame: frameIndex };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const steps = Math.round(dx / 12);
    const next =
      (((dragStartRef.current.startFrame + steps) % SPECIMEN_FRAME_COUNT) +
        SPECIMEN_FRAME_COUNT) %
      SPECIMEN_FRAME_COUNT;
    setFrameIndex(next);
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepFrame(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepFrame(-1);
    }
  };

  const frame = frames[frameIndex % frames.length] ?? SPECIMEN_INITIAL_FRAME;
  const annotations = SITE_INFO.about.specimenAnnotations;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div
        className="mb-10 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end"
        style={{ borderColor: "var(--hairline)" }}
      >
        <h2
          id="about-heading"
          className="font-serif-display text-4xl text-[var(--text)] sm:text-5xl"
        >
          About &amp; Specimen
        </h2>
        <p
          className="font-mono-ui text-xs uppercase tracking-[0.12em]"
          style={{ color: "var(--text-dim)" }}
        >
          HERBARIUM PLATE · 24-FRAME ROTATION
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive 24-frame ASCII Botanical Specimen + Leader-Line Annotations */}
        <div className="editorial-surface flex flex-col gap-4 p-4 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-mono-ui text-xs uppercase tracking-[0.1em]"
              style={{ color: "var(--leaf-b)" }}
            >
              SPECIMEN // {String(frameIndex + 1).padStart(2, "0")}/
              {SPECIMEN_FRAME_COUNT}
            </span>
            <span
              className="font-mono-ui text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--text-dim)" }}
            >
              DRAG OR ←/→ TO ROTATE
            </span>
          </div>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Rotate ASCII botanical specimen"
            aria-valuemin={1}
            aria-valuemax={SPECIMEN_FRAME_COUNT}
            aria-valuenow={frameIndex + 1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className="relative flex flex-1 cursor-grab items-center justify-center overflow-hidden border py-6 active:cursor-grabbing"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "rgba(0, 0, 0, 0.82)",
              touchAction: "pan-y",
            }}
          >
            <pre
              aria-hidden="true"
              className="font-mono-ui select-none text-[7.6px] leading-[1.1] sm:text-[9.5px]"
              style={{ color: "var(--stem)" }}
            >
              {frame.join("\n")}
            </pre>

            {/* Desktop mono leader-line callouts anchored over specimen edges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden sm:block"
            >
              {annotations.map((item, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <div
                    key={item.id}
                    className="font-mono-ui absolute flex items-center gap-1.5 text-[11px]"
                    style={{
                      top: `${item.anchor[1]}%`,
                      left: isRight ? undefined : "3%",
                      right: isRight ? "3%" : undefined,
                    }}
                  >
                    {!isRight && (
                      <div
                        className="px-1.5 py-0.5"
                        style={{ backgroundColor: "rgba(0,0,0,0.82)" }}
                      >
                        <div className="italic text-[var(--text)]">
                          {item.latin}
                        </div>
                        <div className="text-[10px] text-[var(--text-dim)]">
                          {item.skill}
                        </div>
                      </div>
                    )}
                    <span
                      className="tracking-tight"
                      style={{ color: "var(--leaf-b)" }}
                    >
                      {isRight ? "•───" : "───•"}
                    </span>
                    {isRight && (
                      <div
                        className="px-1.5 py-0.5 text-right"
                        style={{ backgroundColor: "rgba(0,0,0,0.82)" }}
                      >
                        <div className="italic text-[var(--text)]">
                          {item.latin}
                        </div>
                        <div className="text-[10px] text-[var(--text-dim)]">
                          {item.skill}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile / semantic accessible annotation list */}
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:sr-only">
            {annotations.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2 border-t pt-2"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span
                  aria-hidden="true"
                  className="font-mono-ui text-xs"
                  style={{ color: "var(--leaf-b)" }}
                >
                  ├─
                </span>
                <div>
                  <div className="font-mono-ui text-xs italic text-[var(--text)]">
                    {item.latin}
                  </div>
                  <div className="font-mono-ui text-[11px] text-[var(--text-dim)]">
                    {item.skill}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Bio, Design Philosophy, Stack */}
        <div className="editorial-surface flex flex-col justify-between p-5 sm:p-7 lg:col-span-6">
          <div className="space-y-6">
            <div>
              <h3
                className="font-mono-ui mb-2 text-xs uppercase tracking-[0.14em]"
                style={{ color: "var(--text-dim)" }}
              >
                PROFILE
              </h3>
              <p className="font-mono-ui max-w-[65ch] text-sm leading-relaxed text-[var(--text)]">
                {SITE_INFO.about.bio}
              </p>
            </div>

            <div
              className="border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <h3
                className="font-mono-ui mb-2 text-xs uppercase tracking-[0.14em]"
                style={{ color: "var(--text-dim)" }}
              >
                DESIGN PHILOSOPHY
              </h3>
              <p
                className="font-mono-ui max-w-[65ch] text-xs leading-relaxed sm:text-sm"
                style={{ color: "var(--stem)" }}
              >
                {SITE_INFO.about.philosophy}
              </p>
            </div>

            <div
              className="border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <h3
                className="font-mono-ui mb-4 text-xs uppercase tracking-[0.14em]"
                style={{ color: "var(--text-dim)" }}
              >
                SYSTEM STACK
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {SITE_INFO.about.stackGroups.map((group) => (
                  <div key={group.label}>
                    <div
                      className="font-mono-ui mb-1.5 text-[11px] uppercase tracking-[0.12em]"
                      style={{ color: "var(--leaf-b)" }}
                    >
                      {group.label}
                    </div>
                    <p
                      className="font-mono-ui text-xs leading-relaxed"
                      style={{ color: "var(--text)" }}
                    >
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className="font-mono-ui mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-[11px]"
            style={{
              borderColor: "var(--hairline)",
              color: "var(--text-dim)",
            }}
          >
            <span>SEED: DETERMINISTIC</span>
            <span>ALLOCATIONS/FRAME: 0</span>
          </div>
        </div>
      </div>
    </section>
  );
}
