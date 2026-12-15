"use client";

import Image from "next/image";
import { TimeSwitch, useTimeOfDay } from "./TimeOfDay";
import { ArrowDown, Github, Linkedin } from "lucide-react";
import { SITE_INFO } from "@/content/site";
import { LocalClock } from "./LocalClock";
import { Navbar } from "./Navbar";
import { SkyLife } from "./SkyLife";
import { Valley, Sprig } from "./Valley";
import { SoundToggle } from "./SoundToggle";
import styles from "./Hero.module.css";

export function Hero() {
  const { night } = useTimeOfDay();

  return (
    <header className={styles.hero} id="top" data-night={night}>
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.art}>
          <Image src="/valley.webp" alt="" fill preload />
          <Image src="/valley-night.webp" alt="" fill loading="eager" fetchPriority="low" />
        </div>
      </div>
      <Valley />
      <SkyLife night={night} />
      <Navbar />
      <div className={styles.intro}>
        <h1>
          {SITE_INFO.firstName} <br />
          {SITE_INFO.lastName}
          <Sprig />
        </h1>
        <p>Full-stack &amp; AI engineer at Merlin AI.<br /> I built Cherry for 10,000+ monthly users.</p>
        <div className={styles.ctas}>
          <a className={`pill ${styles.viewWork}`} href="#experience">Explore work <ArrowDown size={19} aria-hidden="true" /></a>
          {SITE_INFO.contact.socials.map(({ key, href, label }) => (
            <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
              {key === "github" ? <Github size={23} /> : <Linkedin size={22} />}
            </a>
          ))}
        </div>
      </div>
      <div className={styles.baseline}>
        <LocalClock />
        <div className={styles.controls}>
          <SoundToggle />
          <TimeSwitch />
        </div>
      </div>
    </header>
  );
}
