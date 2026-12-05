"use client";

import { useCallback, useRef, useState } from "react";
import type { EcosystemHandle } from "@/engine/ecosystem";
import { EcosystemCanvas } from "./EcosystemCanvas";
import { Navbar, type AsciiMode } from "./Navbar";
import { Hero } from "./Hero";
import { Work } from "./Work";
import { AboutSpecimen } from "./AboutSpecimen";
import { Playground } from "./Playground";
import { FooterContact } from "./FooterContact";

export function PortfolioShell() {
  const [asciiMode, setAsciiMode] = useState<AsciiMode>("on");
  const engineRef = useRef<EcosystemHandle | null>(null);

  const handleModeChange = useCallback((mode: AsciiMode) => {
    setAsciiMode(mode);
  }, []);

  const handleEngineReady = useCallback((handle: EcosystemHandle | null) => {
    engineRef.current = handle;
  }, []);

  const handlePlantFlower = useCallback((normalizedX: number) => {
    engineRef.current?.plantFlower(normalizedX);
  }, []);

  const handlePulseWind = useCallback(() => {
    engineRef.current?.triggerGust(1.6);
  }, []);

  const handlePulseAttractor = useCallback((nx: number, ny: number) => {
    engineRef.current?.pulseAttractor(nx, ny);
  }, []);

  return (
    <div className="relative min-h-screen text-[var(--text)]">
      <EcosystemCanvas
        reducedMotion={asciiMode === "reduced"}
        onEngineReady={handleEngineReady}
      />

      <a
        href="#main-content"
        className="font-mono-ui sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-[var(--text)] focus:bg-[var(--bg)] focus:px-3 focus:py-2 focus:text-xs"
      >
        Skip to content
      </a>

      <Navbar onModeChange={handleModeChange} />

      <main id="main-content" className="relative z-10">
        <Hero />
        <Work />
        <AboutSpecimen />
        <Playground
          onPlantFlower={handlePlantFlower}
          onPulseWind={handlePulseWind}
          onPulseAttractor={handlePulseAttractor}
        />
      </main>

      <div className="relative z-10">
        <FooterContact />
      </div>
    </div>
  );
}
