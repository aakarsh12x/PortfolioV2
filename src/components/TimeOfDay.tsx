"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import styles from "./TimeOfDay.module.css";

const Lighting = createContext<{ night: boolean; toggle: () => void } | null>(null);

export function TimeOfDay({ children }: { children: ReactNode }) {
  const [night, setNight] = useState(false);
  const toggle = () => setNight(previous => !previous);
  return <Lighting.Provider value={{ night, toggle }}>{children}</Lighting.Provider>;
}

export function useTimeOfDay() {
  const lighting = useContext(Lighting);
  if (!lighting) throw new Error("Missing TimeOfDay provider");
  return lighting;
}

export function TimeSwitch({ label = "Night mode" }: { label?: string }) {
  const { night, toggle } = useTimeOfDay();
  return (
    <button className={styles.timeSwitch} type="button" role="switch"
      aria-label={label} aria-checked={night}
      title={night ? "Switch to morning" : "Switch to evening"} onClick={toggle}>
      <span>
        <Sun aria-hidden="true" size={16} />
        <Moon aria-hidden="true" size={15} />
      </span>
    </button>
  );
}
