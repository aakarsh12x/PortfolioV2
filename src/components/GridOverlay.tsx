"use client";

import { useEffect, useState } from "react";

export function GridOverlay() {
  const [enabled, setEnabled] = useState(false);
  const [cellDims, setCellDims] = useState("6px × 10px");

  useEffect(() => {
    const sync = () => {
      const params = new URLSearchParams(window.location.search);
      const isOn = params.get("grid") === "1";
      setEnabled(isOn);
      if (isOn) {
        const root = getComputedStyle(document.documentElement);
        const w = root.getPropertyValue("--cell-w").trim() || "6px";
        const h = root.getPropertyValue("--cell-h").trim() || "10px";
        setCellDims(`${w} × ${h}`);
      }
    };

    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("resize", sync);
    const id = window.setTimeout(sync, 200);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("resize", sync);
      window.clearTimeout(id);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      id="lattice-debug-overlay"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
      style={{
        backgroundImage: `
          repeating-linear-gradient(
            to right,
            rgba(233, 168, 182, 0.16) 0 1px,
            transparent 1px calc(4 * var(--cell-w))
          ),
          repeating-linear-gradient(
            to bottom,
            rgba(233, 168, 182, 0.14) 0 1px,
            transparent 1px calc(4 * var(--cell-h))
          ),
          repeating-linear-gradient(
            to right,
            rgba(237, 234, 227, 0.05) 0 1px,
            transparent 1px var(--cell-w)
          ),
          repeating-linear-gradient(
            to bottom,
            rgba(237, 234, 227, 0.05) 0 1px,
            transparent 1px var(--cell-h)
          )
        `,
      }}
    >
      <div
        className="mono-micro fixed bottom-2 right-3 border px-2 py-0.5"
        style={{
          borderColor: "var(--bloom)",
          backgroundColor: "rgba(0, 0, 0, 0.85)",
          color: "var(--bloom)",
        }}
      >
        GRID ON · CELL {cellDims}
      </div>
    </div>
  );
}

