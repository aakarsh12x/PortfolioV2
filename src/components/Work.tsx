import { PROJECTS, type ProjectEntry } from "@/content/projects";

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
  const spanClass = BENTO_SPAN[index % BENTO_SPAN.length];

  return (
    <article
      data-ascii-avoid="true"
      className={`editorial-surface group flex flex-col justify-between p-4 transition-colors hover:border-[var(--stem)] sm:p-6 ${spanClass}`}
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            {project.role} · {project.year}
          </span>
          <span
            className="mono-micro shrink-0 whitespace-nowrap"
            style={{ color: "var(--leaf-b)" }}
          >
            {project.ditherMode}
          </span>
        </div>

        <figure className="mb-5">
          <div
            className="relative overflow-hidden border p-2.5 sm:p-3"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "rgba(0, 0, 0, 0.78)",
            }}
          >
            <pre
              aria-label={`ASCII dithered preview for ${project.title}`}
              className="font-mono-ui select-none overflow-hidden text-[11px] leading-[1.08] text-[var(--stem)] transition-[color,filter] duration-300 group-hover:text-[var(--text)] group-hover:brightness-110"
            >
              {project.thumb.join("\n")}
            </pre>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-6 translate-y-0 opacity-0 transition-all duration-500 group-hover:translate-y-[140px] group-hover:opacity-100"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(127, 168, 138, 0.18), transparent)",
              }}
            />
          </div>
          <figcaption
            className="font-label mt-2.5 flex items-center gap-3 border-b pb-2"
            style={{ borderColor: "var(--hairline)" }}
          >
            <span>
              Pl. {String(index + 1).padStart(2, "0")} — {project.title}
            </span>
          </figcaption>
        </figure>

        <h3 className="font-display text-[2rem] leading-tight text-[var(--text)]">
          {project.title}
        </h3>
        <p
          className="mono-body mt-2 max-w-[62ch]"
          style={{
            color: "var(--text-dim)",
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
              className="mono-micro border px-2 py-0.5"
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

        <div className="mono-micro flex items-center gap-3">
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
          className="section-h2 text-[var(--text)]"
        >
          Selected <em>Work</em>
        </h2>
        <p
          className="mono-micro"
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
