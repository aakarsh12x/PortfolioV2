import { SITE_INFO } from "@/content/site";

const H_RULE = "─".repeat(120);
const V_RAIL = Array.from({ length: 18 }, () => "│");

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="hero-vignette relative max-w-4xl px-2 py-8 sm:px-6 sm:py-12">
        <p
          className="font-mono-ui mb-6 text-xs uppercase tracking-[0.14em]"
          style={{ color: "var(--leaf-b)" }}
        >
          {SITE_INFO.heroBadge}
        </p>

        {/* Thin ASCII box-drawing frame */}
        <div className="relative" style={{ color: "var(--stem)" }}>
          <div
            aria-hidden="true"
            className="font-mono-ui flex select-none items-center text-xs leading-none"
          >
            <span className="shrink-0">┌</span>
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap">
              {H_RULE}
            </span>
            <span className="shrink-0">┐</span>
          </div>

          <div className="relative flex items-stretch">
            <div
              aria-hidden="true"
              className="font-mono-ui flex w-[1ch] shrink-0 select-none flex-col overflow-hidden text-xs leading-[0.82]"
            >
              {V_RAIL.map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </div>

            <div className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
              <h1
                id="hero-heading"
                className="font-serif-display text-[clamp(3rem,9vw,5.75rem)] font-normal leading-[0.95] text-[var(--text)]"
              >
                {SITE_INFO.name}
              </h1>
              <p
                className="font-mono-ui mt-5 max-w-[60ch] text-xs leading-relaxed sm:text-sm"
                style={{ color: "var(--text-dim)" }}
              >
                {SITE_INFO.heroSubhead}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="font-mono-ui flex w-[1ch] shrink-0 select-none flex-col overflow-hidden text-xs leading-[0.82]"
            >
              {V_RAIL.map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="font-mono-ui flex select-none items-center text-xs leading-none"
          >
            <span className="shrink-0">└</span>
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap">
              {H_RULE}
            </span>
            <span className="shrink-0">┘</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <a
            href="#work"
            className="font-mono-ui inline-flex items-center gap-2 border px-4 py-2.5 text-xs uppercase tracking-[0.1em] transition-colors hover:border-[var(--stem)] hover:text-[var(--text)] sm:text-sm"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
            }}
          >
            <span>{SITE_INFO.heroCta}</span>
            <span aria-hidden="true" className="blink-cursor" />
          </a>

          <span
            className="font-mono-ui text-xs uppercase tracking-[0.12em]"
            style={{ color: "var(--text-dim)" }}
          >
            SYSTEMS · REAL-TIME · INTERFACES
          </span>
        </div>
      </div>
    </section>
  );
}
