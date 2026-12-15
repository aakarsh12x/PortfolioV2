"use client";

import Link from "next/link";
import { ArrowLeft, ChevronDown, Sprout, Wind } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { EcosystemHandle } from "@/engine/ecosystem";
import { EcosystemCanvas } from "./EcosystemCanvas";
import styles from "@/app/garden/garden.module.css";

const STORAGE_KEY = "portfolio:ascii-mode";

export function Playground() {
  const engineRef = useRef<EcosystemHandle | null>(null);
  const [motion, setMotion] = useState(false);
  const [flowers, setFlowers] = useState(0);
  const [gusts, setGusts] = useState(0);
  const [density, setDensity] = useState(1);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      let saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch {
        // Private sessions can still change motion for this visit.
      }
      setMotion(saved ? saved === "on" : !media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    engineRef.current?.setReduced(!motion);
  }, [motion]);

  function toggleMotion() {
    setMotion(!motion);
    try {
      localStorage.setItem(STORAGE_KEY, motion ? "reduced" : "on");
    } catch {
      // The in-memory preference remains active.
    }
  }

  function plant(x: number) {
    engineRef.current?.plantFlower(x);
    setFlowers((count) => count + 1);
  }

  function gust() {
    engineRef.current?.triggerGust(2.2);
    setGusts((count) => count + 1);
  }

  return (
    <main className={styles.garden}>
      <EcosystemCanvas engineRef={engineRef} onPlant={plant} />
      <header className={styles.nav}>
        <Link href="/" data-ascii-avoid>
          <ArrowLeft size={19} aria-hidden="true" /> Back to portfolio
        </Link>
        <button
          data-ascii-avoid
          type="button"
          role="switch"
          aria-checked={motion}
          onClick={toggleMotion}
        >
          Motion <span className={styles.switch} />
        </button>
      </header>

      <div className={styles.intro}>
        <h1 data-ascii-avoid><span>ASCII</span> garden</h1>
        <p data-ascii-avoid>
          <span className={styles.mouse}>
            Click anywhere to plant a flower.
            {motion && " Hold your cursor still to gather fireflies."}
          </span>
          <span className={styles.touch}>
            Tap anywhere to plant a flower{motion && " and attract fireflies"}.
          </span>
        </p>

        <div className={styles.controls} data-ascii-avoid>
          <button
            type="button"
            className={styles.plant}
            onClick={() => plant(0.08 + ((0.24 + flowers * 0.519) % 0.84))}
          >
            <Sprout size={19} aria-hidden="true" /> Plant<span> a flower</span>
          </button>
          <button
            type="button"
            disabled={!motion}
            title={motion ? "Send a gust across the garden" : "Turn on motion to send a gust"}
            onClick={gust}
          >
            <Wind size={18} aria-hidden="true" /> Gust<span> of wind</span>
          </button>
          <label>
            Density
            <span aria-hidden="true">{density === 1 ? "Mid" : density < 1 ? "Low" : "High"}</span>
            <select
              aria-label="Density"
              value={density}
              onChange={(event) => {
                const value = Number(event.target.value);
                setDensity(value);
                engineRef.current?.setDensity(value);
              }}
            >
              <option value={0.5}>Low</option>
              <option value={1}>Mid</option>
              <option value={1.4}>High</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>
        </div>
        <output className={styles.status} data-ascii-avoid>
          {flowers > 0 && <span>{flowers} {flowers === 1 ? "flower" : "flowers"} planted</span>}
          {gusts > 0 && motion && <span>{gusts} {gusts === 1 ? "gust" : "gusts"} sent</span>}
          {!motion && <span>Turn on motion for wind.</span>}
        </output>
      </div>
    </main>
  );
}
