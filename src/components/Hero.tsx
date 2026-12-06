import { SITE_INFO } from "@/content/site";
import { HeroTitleScramble } from "./HeroTitleScramble";
import { HeroWhoami } from "./HeroWhoami";
import { LocalClock } from "./LocalClock";

export function Hero() {
  const { hero } = SITE_INFO;

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="content-col relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-between pb-[calc(2*var(--cell-h))] pt-[calc(1*var(--cell-h))] sm:min-h-[calc(100svh-4.5rem)] sm:pb-[calc(4*var(--cell-h))] sm:pt-[calc(3*var(--cell-h))]"
    >
      {/* Static SVG ink-bleed filter (never animated, disabled in reduced mode) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="hero-ink-bleed"
            x="-2%"
            y="-4%"
            width="104%"
            height="108%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="1"
              seed="3"
              result="paper-grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="paper-grain"
              scale="1.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Vertically centered Hero block inside cols 1-7; right cols 8-12 stay open to garden */}
      <div className="my-auto grid grid-cols-1 py-[calc(1*var(--cell-h))] sm:py-[calc(2*var(--cell-h))] md:grid-cols-12">
        <div
          className="section-scrim flex flex-col gap-[calc(1*var(--cell-h))] sm:gap-[calc(2*var(--cell-h))] md:col-span-7"
          style={
            {
              "--scrim-x": "38%",
              "--scrim-y": "50%",
            } as React.CSSProperties
          }
        >
          {/* Optional 600ms $ whoami intro line */}
          <HeroWhoami text={hero.whoami} />

          {/* 1. Name: Aakarsh roman / Singh italic indented 4 cells */}
          <HeroTitleScramble
            id="hero-heading"
            firstName={SITE_INFO.firstName}
            lastName={SITE_INFO.lastName}
          />

          {/* 3. Positioning line: 22px display roman, max 30ch */}
          <p
            data-ascii-avoid="true"
            className="hero-lead max-w-[30ch] text-[var(--text)]"
          >
            {hero.positioning}
          </p>

          {/* 4. Stack row (mono 12px, dot-separated, single line desktop / max 2 lines mobile) */}
          <p
            data-ascii-avoid="true"
            className="mono-body w-fit"
            style={{ color: "var(--text-dim)" }}
          >
            {hero.stack.join(" · ")}
          </p>

          {/* 5. Actions (4-cell gap above desktop; 2-cell compact mobile) */}
          <div
            data-ascii-avoid="true"
            className="mt-[calc(2*var(--cell-h))] flex w-fit flex-wrap items-center gap-x-[calc(2*var(--cell-w))] gap-y-[calc(1*var(--cell-h))] sm:mt-[calc(4*var(--cell-h))] sm:gap-x-[calc(4*var(--cell-w))]"
          >
            <a
              href="#experience"
              className="mono-body inline-flex items-center border bg-transparent transition-colors duration-120 hover:border-[var(--text)] hover:bg-[var(--text)] hover:text-black focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text)",
                padding: "calc(1 * var(--cell-h)) calc(3 * var(--cell-w))",
              }}
            >
              {hero.primaryCta}
            </a>

            <a
              href={hero.githubUrl}
              className="mono-body text-[var(--text-dim)] underline-offset-[6px] transition-colors duration-120 hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)] focus-visible:underline"
            >
              {hero.githubCta}
            </a>

            <a
              href="#contact"
              className="mono-body text-[var(--text-dim)] underline-offset-[6px] transition-colors duration-120 hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)] focus-visible:underline"
            >
              {hero.contactCta}
            </a>
          </div>
        </div>
      </div>

      {/* Bottom full-width strip (4 cells above viewport bottom desktop; 2 cells compact mobile) */}
      <div className="mt-[calc(2*var(--cell-h))] w-full sm:mt-[calc(4*var(--cell-h))]">
        <div className="hairline-dashed" aria-hidden="true" />
        <div
          data-ascii-avoid="true"
          className="mono-micro flex flex-wrap items-center justify-between gap-x-[calc(3*var(--cell-w))] gap-y-[calc(0.5*var(--cell-h))] sm:gap-x-[calc(4*var(--cell-w))] sm:gap-y-[calc(1*var(--cell-h))]"
          style={{
            paddingTop: "calc(1 * var(--cell-h))",
            color: "var(--text-dim)",
          }}
        >
          <LocalClock uppercase />
          <span>{hero.roleTitle}</span>
          <span>{hero.availability}</span>
        </div>
      </div>
    </section>
  );
}
