"use client";

import { Mushrooms } from "./ForestLife";
import Image from "next/image";
import { ArrowUpRight, Image as ImageIcon, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { PROJECTS } from "@/content/projects";
import { ProjectArt } from "./ProjectArt";
import styles from "./Work.module.css";

function Preview({ name, src }: { name: string; src: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        <ImageIcon size={16} aria-hidden />
        Preview
      </button>
      <dialog
        className={styles.preview}
        aria-label={`${name} website preview`}
        ref={ref}
        onClick={(event) => {
          if (event.target === event.currentTarget) ref.current?.close();
        }}
      >
        <header>
          <h4>{name}</h4>
          <button type="button" aria-label="Close preview" onClick={() => ref.current?.close()}>
            <X size={22} aria-hidden />
          </button>
        </header>
        <Image src={src} alt={`Home page of ${name}`} width={1024} height={485} unoptimized />
      </dialog>
    </>
  );
}

export function Work() {
  const [{ active, expanded, previous }, setChoice] = useState({
    active: 0,
    expanded: true,
    previous: -1,
  });
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const lastSelection = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    // On phones the previous panel can collapse above the viewport.
    const button = lastSelection.current;
    if (button && button.getBoundingClientRect().top < 16) {
      button.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [active]);

  return (
    <section id="work" className="wrap chapter" aria-labelledby="work-heading">
      <h2 className="section-title" id="work-heading">Selected projects<Mushrooms /></h2>
      <div className={styles.projects}>
        {PROJECTS.map((project, index) => {
          const name = project.title;
          const open = index === active && expanded;
          const panel = `work-panel-${project.id}`;
          return (
            <article key={project.id} className={styles.project}>
              <h3>
                <button
                  type="button"
                  aria-controls={panel}
                  aria-expanded={open}
                  className={styles.trigger}
                  ref={(button) => { triggers.current[index] = button; }}
                  onKeyDown={(event) => {
                    const count = PROJECTS.length;
                    const next: Record<string, number> = {
                      ArrowDown: (index + 1) % count,
                      ArrowUp: (index + count - 1) % count,
                      Home: 0,
                      End: count - 1,
                    };
                    if (event.key in next) {
                      event.preventDefault();
                      triggers.current[next[event.key]]?.focus();
                    }
                  }}
                  onClick={(event) => {
                    lastSelection.current = event.currentTarget;
                    const wipe = index !== active && expanded && event.detail > 0
                      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    setChoice({ active: index, expanded: !open, previous: wipe ? active : -1 });
                  }}
                >
                  {name}
                  <span className={styles.year}>{project.year}</span>
                  <svg aria-hidden width="22" height="22" viewBox="0 0 11 11" fill="currentColor">
                    <path d="M0 5h11v1H0z" />
                    {!open && <path d="M5 0h1v11H5z" />}
                  </svg>
                </button>
              </h3>
              {index === active && (
                <div className={styles.art} data-collapsed={!open}>
                  <ProjectArt name={name} />
                  {previous >= 0 && (
                    <div
                      className={styles.outgoing}
                      onAnimationEnd={(event) => {
                        if (event.target === event.currentTarget) {
                          setChoice((choice) => ({ ...choice, previous: -1 }));
                        }
                      }}
                    >
                      <ProjectArt name={PROJECTS[previous].title} frozen />
                    </div>
                  )}
                </div>
              )}
              <div id={panel} hidden={!open} className={styles.details}>
                <p>{project.description}</p>
                <p className={styles.tech}>{project.stack.join(", ")}</p>
                <div className={styles.actions}>
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Live site for ${name}`}>
                      Live site <ArrowUpRight size={16} aria-hidden />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${name} on GitHub`}>
                      GitHub <ArrowUpRight size={16} aria-hidden />
                    </a>
                  )}
                  {project.imageSrc && <Preview name={name} src={project.imageSrc} />}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
