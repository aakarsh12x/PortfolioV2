"use client";

import { useRef } from "react";
import styles from "./Valley.module.css";

export function Sprig() {
  return (
    <svg viewBox="0 0 38 46" className={styles.sprig} shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#184f3b" d="M2 12h10v-2h10V8h6v2h-4v3h-6v3h-4v7h-2v6h-2v10H8V28h2v-6h1v-6H6v-2H2z"/>
      <g className={styles.sway}>
        <path fill="#124735" d="M5 12H2V8H1V5h5v1h4v3h2v4H5zm6-2V5h2V2h3V0h5v5h-2v3h-4v3zm5 5h3v-2h6v2h3v4h-4v1h-4v-1h-3z"/>
        <path fill="#459f45" d="M2 6h4v1h3v2h1v2H7v-1H5V9H2zm11 3V5h2V3h2V1h3v3h-2v2h-3v3zm5 6h6v1h2v2h-6v-1h-2z"/>
        <path fill="#b5df50" d="M3 6h3v1h2v1H4V7H3zm12-2h2V2h3v1h-2v2h-3zM19 15h5v1h-5z"/>
      </g>
      <g className={styles.flower}>
        <path fill="#bf3f21" d="M24 3h4V1h5v3h4v6h-3v4h-6v-2h-5V8h-2V5h3z"/>
        <path fill="#ff7023" d="M24 4h4V2h4v3h4v4h-4v3h-4V9h-5V5h1z"/>
        <path fill="#ffda45" d="M27 5h5v4h-5z"/><path fill="#fff5bd" d="M28 5h2v2h-2zm5 0h2v1h-2zM24 4h3v1h-3z"/>
      </g>
      <g className={styles.tip}>
        <path fill="#1b6640" d="M11 19H8v-2H3v6h2v2h6zm0 9h3v-2h6v4h-2v2h-4v1h-4zm-3 7H5v-2H2v5h2v2h4zm0 4h3v-2h3v5h-2v2H9v2H7v-5h1z"/>
        <path fill="#7ec638" d="M4 18h4v2h2v3H8v-1H6v-2H4zm7 12h3v-3h5v2h-3v1h-2v1h-3zm-8 5h2v1h2v2H5v-1H3zm5 6h2v-2h3v2h-2v1H8z"/>
      </g>
    </svg>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 134 32" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M6 26h11v-3h6v-2h3v-4h6v-3h8v-2h6v2h4V9h4V6h6V3h11v3h5v4h4v5h4v-2h10v4h5v4h7v2h9v3h14v2H6zM0 29h20v1H0zm113 0h20v2h-20z"/>
      <path fill="var(--cloud-shade)" d="M21 26h6v-3h8v-2h6v2h8v-1h5v-2h5v-4h4v-2h8v2h4v3h9v-2h7v3h4v4h9v2h14v2H21z"/>
      <path d="M32 27h20v-1h10v2H32zm35-4h6v-2h8v2h5v2H67zm18 6h20v2H85z" />
    </svg>
  );
}

function Balloon() {
  const balloon = useRef<HTMLButtonElement>(null);
  const lift = () => {
    const node = balloon.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    node.getAnimations().forEach(animation => animation.cancel());
    node.animate([
      { transform: "translateY(0)" },
      { transform: "translateY(-47%) rotate(5deg)", offset: .34 },
      { transform: "translateY(-39%) rotate(-3deg)", offset: .55 },
      { transform: "translateY(0)" },
    ], {duration: 2300, easing:"cubic-bezier(.36,0,.3,1)"});
  };

  return (
    <div className={styles.float}>
      <button type="button" className={styles.balloon} ref={balloon} onClick={lift} aria-label="Give the balloon a lift">
        <svg viewBox="0 0 40 53" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#502b36" d="M14 33h1v4h1v4h1v4h-1v-3h-1v-4h-1zm12 0h-1v4h-1v4h-1v4h1v-3h1v-4h1zM19 34h2v10h-2z"/>
          <path fill="#78242a" d="M14 1h12v1h4v2h3v2h2v3h2v4h1v10h-1v3h-2v3h-2v2h-2v2h-3v2h-2v2H14v-2h-2v-2H9v-2H7v-2H5v-3H3v-3H2V13h1V9h2V6h2V4h3V2h4z"/>
          <path fill="#d94423" d="M14 2h12v1h4v2h3v2h2v4h1v3h1v9h-1v3h-2v2h-2v3h-2v1h-3v2h-2v2H15v-2h-2v-2h-3v-2H8v-2H6v-3H4v-3H3v-9h1v-3h2V7h2V5h3V3h3z"/>
          <path fill="#ff772a" d="M14 2h9v1h4v3h3v4h2v4h1v8h-2v4h-2v3h-4v3h-3v3h-6v-2h-3v-2h-3v-3H7v-4H5v-3H4v-8h1v-3h2V7h2V5h3V3h2z"/>
          <path fill="#fff1c4" d="M17 2h2v2h-2v4h-2v6h-1v9h1v5h1v5h1v2h-2v-3h-2v-3h-2v-4h-1v-4H9v-9h2V8h2V5h2V3h2zM8 6h2V5h2V4h2v1h-2v2h-2v2H8v4H7v5H6v4H5v-1H4v-8h1v-3h2V7h1z"/>
          <path fill="#ffc87f" d="M21 2h2v1h2v3h2v4h2v4h1v9h-1v3h-1v3h-2v3h-2v3h-2v-2h1v-5h1v-5h1V13h-1V8h-1V4h-2zM28 4h2v1h2v2h2v3h1v4h1v9h-2V13h-1v-3h-2V7h-2z"/>
          <path fill="#fff9da" d="M12 6h2v2h-2zm-1 3h2v4h-2zm-1 5h2v3h-2zm9-10h2v6h-2z"/>
          <path fill="#721e2d" opacity=".44" d="M4 22h4v2h2v2h7v1h8v-1h5v-2h3v-3h4v3h-1v3h-3v3h-2v2h-3v2h-3v2H15v-2h-3v-2h-2v-2H7v-3H5z"/>
          <path fill="#702731" d="M14 35h12v3H14zm1 9h10v5h-1v2h-8v-2h-1z"/>
          <path fill="#d67b35" d="M16 45h7v4h-7z"/><path fill="#ffc576" d="M16 45h4v3h-4z"/>
          <path className={styles.flame} fill="#ffbd2d" d="M18 42v-4h4v4h-1v1h-2v-1z"/>
          <path fill="#ffea8b" d="M19 41h2v2h-2z"/>
        </svg>
      </button>
    </div>
  );
}

export function Valley() {
  return (
    <>
      <div className={styles.clouds} aria-hidden>
        <Cloud className={styles.high} />
        <Cloud className={styles.low} />
        <Cloud className={styles.far} />
      </div>
      <Balloon />
    </>
  );
}
