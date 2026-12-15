"use client";

import { useTimeOfDay } from "./TimeOfDay";
import { Robin } from "./ForestLife";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SITE_INFO } from "@/content/site";
import { CareerTrail, stops } from "./CareerTrail";
import styles from "./ExperienceSection.module.css";

const jobs = SITE_INFO.experience;

export function ExperienceSection() {
  const { night } = useTimeOfDay();
  const [current, setCurrent] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rows = Array.from(list.current!.children);
    let frame = 0;
    const update = () => {
      frame = 0;
      const map = panel.current!;
      const stacked = map.offsetWidth >= list.current!.offsetWidth;
      const center = stacked ? map.offsetHeight + 90 : window.innerHeight * 0.5;
      const last = rows.findIndex(row => row.getBoundingClientRect().bottom >= center);
      setCurrent(last < 0 ? jobs.length - 1 : last);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="experience" data-night={night} aria-labelledby="experience-heading" className={styles.experience}>
      <div className="wrap chapter">
        <h2 className="section-title" id="experience-heading">Experience<Robin /></h2>
        <div className={styles.journey}>
          <div className={styles.panel} ref={panel}>
            <nav className={styles.map} aria-label="Jump to a role">
              <Image src="/river-trail.webp" alt="" width={1254} height={1254} />
              <Image src="/river-trail-night.webp" alt="" width={1254} height={1254} fetchPriority="low" />
              <CareerTrail current={current} />
              {jobs.map(({ id, company }, i) => (
                <a key={id} href={`#${id}`} aria-current={current === i ? "location" : undefined}
                  style={{ left: `${stops[i][0]}%`, top: `${stops[i][1]}%` }}>
                  <span>{company}</span>
                </a>
              ))}
            </nav>
          </div>
          <ol ref={list} className={styles.list}>
            {jobs.map((job, i) => (
              <li key={job.id} id={job.id} data-current={current === i}>
                <div className={styles.period}>{job.period}</div>
                <h3>
                  {job.company}
                  {"products" in job && <span className={styles.products}>{job.products.join(" & ")}</span>}
                </h3>
                <p className={styles.role}>{job.role}</p>
                <p>{job.summary}</p>
                {"productWork" in job && <p>{job.productWork}</p>}
                {job.detail && <p>{job.detail}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
