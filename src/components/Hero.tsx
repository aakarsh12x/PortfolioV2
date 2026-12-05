import { SITE_INFO } from "@/content/site";
import { HeroTitleScramble } from "./HeroTitleScramble";

const H_RULE = "─".repeat(120);
const V_RAIL = Array.from({ length: 48 }, () => "│");

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-6xl flex-col justify-center px-4 pb-24 pt-6 sm:px-6 sm:pb-28 sm:pt-8"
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

      <div
        data-ascii-avoid="true"
        className="hero-vignette relative max-w-5xl px-2 py-2 sm:px-6 sm:py-3"
      >
        <p
          className="mono-micro mb-4 flex flex-wrap items-baseline gap-x-2"
          style={{ color: "var(--leaf-b)" }}
        >
          <span>&#47;&#47; FULL-STACK ENGINEER</span>
          <span
            className="font-display text-[22px] italic leading-none normal-case"
            style={{ color: "var(--bloom)" }}
          >
            &amp;
          </span>
          <span>BUILDER</span>
        </p>

        {/* Thin ASCII box-drawing frame */}
        <div className="relative" style={{ color: "var(--stem)" }}>
          <div
            aria-hidden="true"
            className="font-mono-ui flex select-none items-center text-[11px] leading-none"
          >
            <span className="shrink-0">┌</span>
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap">
              {H_RULE}
            </span>
            <span className="shrink-0">┐</span>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="font-mono-ui pointer-events-none absolute inset-y-0 left-0 flex w-[1ch] select-none flex-col overflow-hidden text-[11px] leading-[0.85]"
            >
              {V_RAIL.map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </div>

            <div className="min-w-0 px-4 py-5 sm:px-9 sm:py-8">
              <HeroTitleScramble id="hero-heading" text={SITE_INFO.name} />
              <p
                className="mono-body mt-5 max-w-[62ch]"
                style={{ color: "var(--text-dim)" }}
              >
                {SITE_INFO.heroSubhead}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="font-mono-ui pointer-events-none absolute inset-y-0 right-0 flex w-[1ch] select-none flex-col overflow-hidden text-[11px] leading-[0.85]"
            >
              {V_RAIL.map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="font-mono-ui flex select-none items-center text-[11px] leading-none"
          >
            <span className="shrink-0">└</span>
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap">
              {H_RULE}
            </span>
            <span className="shrink-0">┘</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-6">
          <a
            href="#work"
            className="font-mono-ui inline-flex items-center gap-2 border px-4 py-2.5 text-[14px] uppercase tracking-[0.1em] transition-colors hover:border-[var(--stem)] hover:text-[var(--text)]"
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
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            SYSTEMS · REAL-TIME · INTERFACES
          </span>
        </div>
      </div>
    </section>
  );
}
