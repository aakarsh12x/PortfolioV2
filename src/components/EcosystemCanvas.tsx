"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createEcosystem, type EcosystemHandle } from "@/engine/ecosystem";
import styles from "@/app/garden/garden.module.css";

interface EcosystemCanvasProps {
  engineRef: RefObject<EcosystemHandle | null>;
  onPlant: (x: number) => void;
}

export function EcosystemCanvas({ engineRef, onPlant }: EcosystemCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lights = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !lights.current) return;
    const garden = createEcosystem(canvas, lights.current, { reducedMotion: true });
    engineRef.current = garden;
    garden.start();
    return () => {
      garden.destroy();
      engineRef.current = null;
    };
  }, [engineRef]);

  return (
    <>
      <canvas
        className={styles.meadow}
        aria-hidden="true"
        ref={ref}
        onClick={(event) => onPlant(event.clientX / event.currentTarget.clientWidth)}
      />
      <canvas className={styles.fireflies} aria-hidden="true" ref={lights} />
    </>
  );
}
