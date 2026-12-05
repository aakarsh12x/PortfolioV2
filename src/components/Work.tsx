"use client";

import { useMemo, useState } from "react";
import { PROJECTS, type ProjectEntry } from "@/content/projects";

const SHIFT_MAP: Record<string, string> = {
  ".": ":",
  ":": "-",
  "-": "=",
  "=": "+",
  "+": "*",
  "*": "#",
  "#": "%",
  "%": "@",
  "@": "✦",
};

function shiftThumbRamp(lines: readonly string[]): string[] {
  return lines.map((line) => {
    let out = "";
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      out += SHIFT_MAP[ch] ?? ch;
    }
    return out;
  });
}

// Asymmetric bento spans across 4 cards (7 + 5, 5 + 7 on md+)
const BENTO_SPAN = [
  "md:col-span-7",
  "md:col-span-5",
  "md:col-span-5",
  "md:col-span-7",
] as const;

function ProjectCard({
  project,
  index,
}: {
  project: ProjectEntry;
  index: number;
}) {
  const [hovered, setHovered] = useState(false);
  const shiftedThumb = useMemo(() => shiftThumbRamp(project.thumb), [project.thumb]);
  const spanClass = BENTO_SPAN[index % BENTO_SPAN.length];

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`editorial-surface group flex flex-col justify-between p-4 transition-colors hover:border-[var(--stem)] sm:p-6 ${spanClass}`}
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className="font-mono-ui text-xs uppercase tracking-[0.12em]"
            style={{ color: "var(--text-dim)" }}
          >
            {project.role} · {project.year}
          </span>
          <span
            className="font-mono-ui shrink-0 whitespace-nowrap text-[11px] uppercase tracking-[0.1em]"
            style={{ color: "var(--leaf-b)" }}
          >
            {project.ditherMode}
          </span>
        </div>

        <div
          className="relative mb-5 overflow-hidden border p-2.5 sm:p-3"
          style={{
            borderColor: "var(--hairline)",
            backgroundColor: "rgba(0, 0, 0, 0.78)",
          }}
        >
          <pre
            aria-label={`ASCII dithered preview for ${project.title}`}
            className="font-mono-ui select-none overflow-hidden text-[7.8px] leading-[1.12] transition-colors duration-300 sm:text-[9.5px]"
            style={{
              color: hovered ? "var(--text)" : "var(--stem)",
            }}
          >
            {(hovered ? shiftedThumb : project.thumb).join("\n")}
          </pre>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-5 opacity-0 transition-all duration-500 group-hover:opacity-100"
            style={{
              top: hovered ? "84%" : "0%",
              background:
                "linear-gradient(to bottom, transparent, rgba(127, 168, 138, 0.16), transparent)",
            }}
          />
        </div>

        <h3
          className="font-serif-display text-3xl leading-tight text-[var(--text)]"
          style={{ textShadow: "0 1px 2px rgba(0,0,0,0.85)" }}
        >
          {project.title}
        </h3>
        <p
          className="font-mono-ui mt-2 max-w-[60ch] text-xs leading-relaxed sm:text-[13px]"
          style={{
            color: "var(--text-dim)",
            textShadow: "0 1px 2px rgba(0,0,0,0.85)",
          }}
        >
          {project.description}
        </p>
      </div>

      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        style={{ borderColor: "var(--hairline)" }}
      >
        <ul
          className="flex flex-wrap gap-1.5"
          aria-label={`Stack for ${project.title}`}
        >
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="font-mono-ui border px-2 py-0.5 text-[11px]"
              style={{
                borderColor: "var(--hairline)",
                backgroundColor: "rgba(0, 0, 0, 0.45)",
                color: "var(--text-dim)",
              }}
            >
              {tech}
            </li>
          ))}
        </ul>

        <div className="font-mono-ui flex items-center gap-3 text-xs">
          <a
            href={project.liveUrl}
            aria-label={`Live deployment for ${project.title} (${project.placeholderKey})`}
            className="underline-offset-4 transition-colors hover:text-[var(--leaf-b)] hover:underline"
            style={{ color: "var(--text)" }}
          >
            [ Live -&gt; ]
          </a>
          <a
            href={project.repoUrl}
            aria-label={`Source repository for ${project.title} (${project.placeholderKey})`}
            className="underline-offset-4 transition-colors hover:text-[var(--text)] hover:underline"
            style={{ color: "var(--text-dim)" }}
          >
            [ Source ]
          </a>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div
        className="mb-10 flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-end"
        style={{ borderColor: "var(--hairline)" }}
      >
        <h2
          id="work-heading"
          className="font-serif-display text-4xl text-[var(--text)] sm:text-5xl"
        >
          Selected Work
        </h2>
        <p
          className="font-mono-ui text-xs uppercase tracking-[0.12em]"
          style={{ color: "var(--text-dim)" }}
        >
          4 SYSTEMS · PRE-DITHERED PLATES
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {PROJECTS.map((project, idx) => (
          <ProjectCard key={project.id} project={project} index={idx} />
        ))}
      </div>
    </section>
  );
}
