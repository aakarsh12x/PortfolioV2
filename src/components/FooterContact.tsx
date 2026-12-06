import Image from "next/image";
import { SITE_INFO } from "@/content/site";
import { CopyEmailButton } from "./CopyEmailButton";
import { LocalClock } from "./LocalClock";

const WILDFLOWER_ROW_1 = "    +      @         *      0         +        @       *     0       +      @     *      0         +        @       *      0        +      @    *";
const WILDFLOWER_ROW_2 = "   \\|/    /|\\   ~   /|\\    \\|/   ~   \\|/      /|\\     /|\\   \\|/  ~  \\|/    /|\\   /|\\    \\|/   ~   \\|/      /|\\     /|\\    \\|/   ~   \\|/    /|\\  /|\\";
const WILDFLOWER_ROW_3 = "  ._|_.  ._|_.     ._|_.  ._|_.     ._|_.    ._|_.   ._|_. ._|_.   ._|_.  ._|_. ._|_.  ._|_.     ._|_.    ._|_.   ._|_.  ._|_.     ._|_.  ._|_. ._|_.";

export function FooterContact() {
  const { contact } = SITE_INFO;
  const activeSocials = contact.socials.filter(
    (s) => s.href && !s.href.startsWith("{{")
  );

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="content-col"
      style={{
        paddingTop: "calc(12 * var(--cell-h))",
        paddingBottom: "calc(4 * var(--cell-h))",
      }}
    >
      <div
        className="section-scrim"
        style={
          {
            "--scrim-x": "44%",
            "--scrim-y": "45%",
          } as React.CSSProperties
        }
      >
        <div className="hairline-dashed" aria-hidden="true" />

        <div
          className="flex items-center justify-between gap-4"
          style={{ marginTop: "calc(2 * var(--cell-h))" }}
        >
          <span
            data-ascii-avoid="true"
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            05 ─ CONTACT
          </span>
          <span
            data-ascii-avoid="true"
            className="mono-micro"
            style={{ color: "var(--text-dim)" }}
          >
            (OPEN TO OWNERSHIP)
          </span>
        </div>

        {/* Tight 2-column spread: copy + actions paired directly beside portrait plate */}
        <div
          className="grid grid-cols-1 items-start md:grid-cols-12"
          style={{
            marginTop: "calc(4 * var(--cell-h))",
            gap: "calc(4 * var(--cell-h)) calc(4 * var(--cell-w))",
          }}
        >
          <div
            className="flex flex-col md:col-span-7"
            style={{ gap: "calc(3 * var(--cell-h))" }}
          >
            <h2
              id="contact-heading"
              data-ascii-avoid="true"
              className="section-h2 text-[var(--text)]"
            >
              {contact.headlineLead} <em>{contact.headlineEmphasis}</em>
            </h2>

            <p
              data-ascii-avoid="true"
              className="display-lead max-w-[44ch]"
              style={{ color: "var(--text-dim)" }}
            >
              {contact.subcopy}
            </p>

            <div
              data-ascii-avoid="true"
              className="mt-[calc(1*var(--cell-h))] flex flex-wrap items-center gap-x-[calc(3*var(--cell-w))] gap-y-[calc(2*var(--cell-h))]"
            >
              <a
                href={`mailto:${contact.email}`}
                className="mono-body inline-flex items-center border bg-transparent transition-colors duration-120 hover:border-[var(--text)] hover:bg-[var(--text)] hover:text-black focus-visible:border-[var(--bloom)] focus-visible:text-[var(--bloom)]"
                style={{
                  borderColor: "var(--hairline)",
                  color: "var(--text)",
                  padding: "calc(1 * var(--cell-h)) calc(3 * var(--cell-w))",
                }}
              >
                [ Email Me -&gt; ]
              </a>

              <CopyEmailButton email={contact.email} />
            </div>

            <nav
              data-ascii-avoid="true"
              aria-label="Social links"
              className="flex w-fit flex-wrap gap-x-[calc(4*var(--cell-w))] gap-y-[calc(1*var(--cell-h))] pt-[calc(1*var(--cell-h))]"
            >
              {activeSocials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono-body text-[var(--text-dim)] underline-offset-[6px] transition-colors duration-120 hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)] focus-visible:underline"
                >
                  {social.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Framed color portrait with dark-theme dim calibration */}
          <figure
            data-ascii-avoid="true"
            className="w-[210px] select-none border sm:w-[240px] md:col-span-4 md:col-start-9 md:justify-self-end"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "rgba(0, 0, 0, 0.9)",
            }}
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src="/profile.jpg"
                alt="Portrait of Aakarsh Singh"
                width={480}
                height={600}
                unoptimized
                className="h-full w-full scale-[1.06] object-cover object-[50%_18%] brightness-[0.76] contrast-[1.08] saturate-[0.88] transition-all duration-300 hover:brightness-90"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0.08) 55%, rgba(0, 0, 0, 0.65) 100%)",
                }}
              />
            </div>
            <figcaption
              className="mono-micro flex items-center justify-between border-t px-[calc(1.5*var(--cell-w))] py-[calc(0.75*var(--cell-h))]"
              style={{
                borderColor: "var(--hairline)",
                color: "var(--text-dim)",
              }}
            >
              <span>AAKARSH SINGH</span>
              <span>IN</span>
            </figcaption>
          </figure>
        </div>

        {/* Colophon */}
        <div style={{ marginTop: "calc(6 * var(--cell-h))" }}>
          <div className="hairline-dashed" aria-hidden="true" />
          <div
            data-ascii-avoid="true"
            className="font-mono-ui flex flex-wrap items-center justify-between gap-[calc(2*var(--cell-w))] text-[11px] leading-[calc(2*var(--cell-h))] tracking-[0.06em]"
            style={{
              paddingTop: "calc(2 * var(--cell-h))",
              paddingBottom: "calc(4 * var(--cell-h))",
              color: "var(--text-dim)",
            }}
          >
            <LocalClock />
            <span>Designed and built with intent · © 2026</span>
          </div>
        </div>
      </div>

      {/* Existing wildflower footer border */}
      <div
        aria-hidden="true"
        className="font-mono-ui select-none overflow-hidden whitespace-pre text-[11px] leading-[1.2]"
      >
        <div style={{ color: "var(--bloom)" }}>{WILDFLOWER_ROW_1}</div>
        <div style={{ color: "var(--leaf-b)" }}>{WILDFLOWER_ROW_2}</div>
        <div style={{ color: "var(--leaf-a)" }}>{WILDFLOWER_ROW_3}</div>
      </div>
    </footer>
  );
}
