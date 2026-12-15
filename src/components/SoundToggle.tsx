"use client";

import { useEffect, useRef, useState } from "react";
import { playWoodland } from "./woodland";
import styles from "./SoundToggle.module.css";

export function SoundToggle() {
  const stop = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => stop.current?.(), []);

  function turnOff() {
    stop.current?.();
    stop.current = null;
    setPlaying(false);
  }

  function handleError() {
    turnOff();
    setFailed(true);
  }

  function toggle() {
    if (stop.current) return turnOff();
    try {
      stop.current = playWoodland(handleError);
      setFailed(false);
      setPlaying(true);
    } catch {
      handleError();
    }
  }

  return (
    <button type="button" className={styles.toggle} aria-pressed={playing} onClick={toggle}>
      <span className={styles.wave} aria-hidden="true">
        {[4, 8, 6, 12, 8, 6, 4].map((height, index) => (
          <span key={index} style={{ height, animationDelay: `${-index * 315}ms` }} />
        ))}
      </span>
      {failed ? (
        <span role="status">Sound unavailable</span>
      ) : (
        <span className={styles.label}>Sound <span aria-hidden="true">{playing ? "on" : "off"}</span></span>
      )}
    </button>
  );
}
