"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PROJECTS, type ProjectEntry } from "@/content/projects";
import { SectionHeader } from "./SectionHeader";

function downsampleThumbTo28x14(lines: readonly string[]): string[] {
  const srcH = lines.length;
  const srcW = srcH > 0 ? lines[0].length : 0;
  if (srcH === 0 || srcW === 0) return [];
  const out: string[] = [];
  for (let r = 0; r < 14; r++) {
    const sy = Math.min(srcH - 1, Math.floor((r / 14) * srcH));
    const rowStr = lines[sy];
    let line = "";
    for (let c = 0; c < 28; c++) {
      const sx = Math.min(srcW - 1, Math.floor((c / 28) * srcW));
      line += rowStr[sx] ?? " ";
    }
    out.push(line);
  }
  return out;
}

function PreviewThumb({
  project,
  wipeColor,
}: {
  project: ProjectEntry;
  wipeColor: boolean;
}) {
  const thumb28x14 = downsampleThumbTo28x14(project.thumb);

  return (
    <div
      className="border p-[calc(1*var(--cell-h))_calc(2*var(--cell-w))]"
      style={{
        borderColor: "var(--hairline)",
        backgroundColor: "rgba(0, 0, 0, 0.9)",
      }}
    >
      <div
        className="relative overflow-hidden border"
        style={{
          borderColor: "var(--hairline)",
          width: "calc(28 * var(--cell-w))",
          height: "calc(14 * var(--cell-h))",
          backgroundColor: "#000000",
        }}
      >
        <pre
          aria-hidden="true"
          className="font-mono-ui origin-top-left select-none text-[11px] leading-[1.0] text-[var(--stem)]"
          style={{
            transform: "scale(0.84)",
            width: "120%",
          }}
        >
          {thumb28x14.join("\n")}
        </pre>

        {/* True-color radial wipe (400ms) on hover/focus */}
        {project.imageSrc && (
          <Image
            src={project.imageSrc}
            alt=""
            width={240}
            height={160}
            unoptimized
            className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-[clip-path] duration-400 ease-out"
            style={{
              clipPath: wipeColor
                ? "circle(100% at 50% 50%)"
                : "circle(0% at 50% 50%)",
            }}
          />
        )}
      </div>
    </div>
  );
}

export function Work() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [wipeActive, setWipeActive] = useState(false);
  const [isFineDesktop, setIsFineDesktop] = useState(false);

  const plateRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);

  const activePlateIdx = hoveredIdx !== null ? hoveredIdx : focusedIdx;

  useEffect(() => {
    const updateMedia = () => {
      const wide = window.innerWidth > 768;
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      setIsFineDesktop(wide && fine);
    };
    updateMedia();
    window.addEventListener("resize", updateMedia);
    return () => window.removeEventListener("resize", updateMedia);
  }, []);

  useEffect(() => {
    if (activePlateIdx === null) return;
    let cancelled = false;
    const id = window.requestAnimationFrame(() => {
      if (!cancelled) setWipeActive(true);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
      setWipeActive(false);
    };
  }, [activePlateIdx]);

  useEffect(() => {
    if (!isFineDesktop || hoveredIdx === null) {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      return;
    }

    const tick = () => {
      const el = plateRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const pw = rect.width || 220;
        const ph = rect.height || 170;
        const clampedX = Math.max(
          12,
          Math.min(window.innerWidth - pw - 12, targetPos.current.x + 24)
        );
        const clampedY = Math.max(
          12,
          Math.min(window.innerHeight - ph - 12, targetPos.current.y + 24)
        );

        currentPos.current.x += (clampedX - currentPos.current.x) * 0.15;
        currentPos.current.y += (clampedY - currentPos.current.y) * 0.15;
        el.style.transform = `translate3d(${currentPos.current.x.toFixed(1)}px, ${currentPos.current.y.toFixed(1)}px, 0)`;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [isFineDesktop, hoveredIdx]);

  const handleMouseMove = (e: React.MouseEvent) => {
    targetPos.current.x = e.clientX;
    targetPos.current.y = e.clientY;
    if (hoveredIdx === null) {
      currentPos.current.x = Math.max(
        12,
        Math.min(window.innerWidth - 240, e.clientX + 24)
      );
      currentPos.current.y = Math.max(
        12,
        Math.min(window.innerHeight - 190, e.clientY + 24)
      );
    }
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="content-col"
      style={{
        paddingTop: "calc(12 * var(--cell-h))",
        paddingBottom: "calc(12 * var(--cell-h))",
      }}
    >
      <SectionHeader
        index="02"
        label="WORK"
        countLabel={`${PROJECTS.length} systems`}
        headingId="work-heading"
        title={
          <>
            Selected <em>Work</em>
          </>
        }
      />

      <div
        className="section-scrim relative grid grid-cols-1 lg:grid-cols-12"
        style={
          {
            gap: "calc(4 * var(--cell-w))",
            "--scrim-x": "46%",
            "--scrim-y": "50%",
          } as React.CSSProperties
        }
      >
        <ul
          className="lg:col-span-9"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {PROJECTS.map((project, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const isDimmed =
              activePlateIdx !== null && activePlateIdx !== idx;
            const isExpanded = expandedIdx === idx;
            const isHighlighted = activePlateIdx === idx;

            return (
              <li
                key={project.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                className={`transition-opacity duration-200 ${
                  isDimmed ? "opacity-40" : "opacity-100"
                }`}
              >
                <div className="hairline-dashed" aria-hidden="true" />

                <div
                  className="grid grid-cols-12 items-start gap-[calc(2*var(--cell-w))]"
                  style={{
                    minHeight: "calc(8 * var(--cell-h))",
                    paddingTop: "calc(2 * var(--cell-h))",
                    paddingBottom: "calc(2 * var(--cell-h))",
                  }}
                >
                  {/* Primary clickable row button for keyboard dock + mobile accordion */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`work-panel-${project.id}`}
                    onFocus={() => setFocusedIdx(idx)}
                    onBlur={() =>
                      setFocusedIdx((cur) => (cur === idx ? null : cur))
                    }
                    onClick={() =>
                      setExpandedIdx((cur) => (cur === idx ? null : idx))
                    }
                    className="group col-span-12 grid cursor-pointer grid-cols-12 items-baseline gap-[calc(2*var(--cell-w))] text-left focus-visible:outline-none"
                  >
                    <span
                      data-ascii-avoid="true"
                      className="mono-micro col-span-2 md:col-span-1"
                      style={{
                        color: isHighlighted ? "var(--bloom)" : "var(--text-dim)",
                      }}
                    >
                      {num}
                    </span>

                    <span
                      data-ascii-avoid="true"
                      className="col-span-8 min-w-0 md:col-span-6"
                    >
                      <span
                        className="row-title block transition-colors group-hover:text-[var(--bloom)] group-focus-visible:text-[var(--bloom)]"
                        style={{
                          color: isHighlighted ? "var(--bloom)" : "var(--text)",
                        }}
                      >
                        {project.title}
                      </span>
                      <span
                        className="mono-body mt-[calc(0.5*var(--cell-h))] block"
                        style={{ color: "var(--text-dim)" }}
                      >
                        {project.description}
                      </span>
                    </span>

                    <span
                      data-ascii-avoid="true"
                      className="hidden flex-wrap gap-[calc(1*var(--cell-w))] md:col-span-3 md:flex"
                    >
                      {project.stack.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="mono-micro"
                          style={{ color: "var(--text-dim)" }}
                        >
                          {tag}
                        </span>
                      ))}
                    </span>

                    <span
                      data-ascii-avoid="true"
                      className="mono-micro hidden md:col-span-1 md:block md:text-right"
                      style={{ color: "var(--text-dim)" }}
                    >
                      {project.year}
                    </span>

                    <span
                      data-ascii-avoid="true"
                      aria-hidden="true"
                      className={`mono-body col-span-2 text-right transition-transform duration-150 md:col-span-1 ${
                        isHighlighted ? "translate-x-[6px]" : "translate-x-0"
                      }`}
                      style={{
                        color: isHighlighted ? "var(--bloom)" : "var(--text-dim)",
                      }}
                    >
                      -&gt;
                    </span>
                  </button>

                  {/* Dev 2nd line: full dot-separated stack + [ live ] [ repo ] links */}
                  <div
                    data-ascii-avoid="true"
                    className="mono-micro col-span-10 col-start-3 flex flex-wrap items-center justify-between gap-x-[calc(3*var(--cell-w))] gap-y-[calc(1*var(--cell-h))] md:col-span-11 md:col-start-2"
                    style={{ color: "var(--text-dim)" }}
                  >
                    <span className="normal-case tracking-[0.06em]">
                      {project.stack.join(" · ")}
                    </span>
                    <span className="flex items-center gap-[calc(2*var(--cell-w))] normal-case tracking-[0.06em]">
                      {project.liveUrl && !project.liveUrl.startsWith("{{") && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Live deployment for ${project.title}`}
                          className="text-[var(--text)] underline-offset-[4px] transition-colors hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)]"
                        >
                          [ live ]
                        </a>
                      )}
                      {project.repoUrl && !project.repoUrl.startsWith("{{") && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Source repository for ${project.title}`}
                          className="text-[var(--text-dim)] underline-offset-[4px] transition-colors hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)]"
                        >
                          [ repo ]
                        </a>
                      )}
                    </span>
                  </div>
                </div>

                {/* Touch / <=768px accordion preview */}
                {isExpanded && (
                  <div
                    id={`work-panel-${project.id}`}
                    className="pb-[calc(3*var(--cell-h))] pt-[calc(1*var(--cell-h))] md:hidden"
                  >
                    <div className="hairline-dashed mb-[calc(2*var(--cell-h))]" />
                    <div
                      data-ascii-avoid="true"
                      className="overflow-hidden border"
                      style={{
                        borderColor: "var(--hairline)",
                        backgroundColor: "rgba(0, 0, 0, 0.96)",
                      }}
                    >
                      {project.imageSrc ? (
                        <Image
                          src={project.imageSrc}
                          alt={`Preview for ${project.title}`}
                          width={360}
                          height={220}
                          unoptimized
                          className="h-auto w-full object-cover"
                        />
                      ) : (
                        <pre
                          aria-label={`ASCII architecture diagram for ${project.title}`}
                          className="font-mono-ui overflow-x-auto p-[calc(1*var(--cell-h))_calc(2*var(--cell-w))] text-[11px] leading-[1.2] text-[var(--stem)]"
                        >
                          {project.thumb.join("\n")}
                        </pre>
                      )}
                    </div>
                  </div>
                )}

                {idx === PROJECTS.length - 1 && (
                  <div className="hairline-dashed" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>

        {/* Keyboard-focus docked preview (right column on lg+) */}
        <div className="hidden lg:col-span-3 lg:block">
          {focusedIdx !== null && hoveredIdx === null && (
            <div
              id="work-docked-plate"
              className="sticky top-[calc(12*var(--cell-h))]"
            >
              <PreviewThumb
                project={PROJECTS[focusedIdx]}
                wipeColor={wipeActive}
              />
            </div>
          )}
        </div>
      </div>

      {/* Desktop cursor-following preview (no caption) */}
      {isFineDesktop && hoveredIdx !== null && (
        <div
          id="work-floating-plate"
          ref={plateRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30"
          style={{
            transform: "translate3d(-999px, -999px, 0)",
          }}
        >
          <PreviewThumb
            project={PROJECTS[hoveredIdx]}
            wipeColor={wipeActive}
          />
        </div>
      )}
    </section>
  );
}
