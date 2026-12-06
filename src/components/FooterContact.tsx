import Image from "next/image";
import { SITE_INFO } from "@/content/site";
import { CopyEmailButton } from "./CopyEmailButton";
import { LocalClock } from "./LocalClock";
import { SectionHeader } from "./SectionHeader";

const WILDFLOWER_ROW_1 = "    +      @         *      0         +        @       *     0       +      @     *      0         +        @       *      0        +      @    *";
const WILDFLOWER_ROW_2 = "   \\|/    /|\\   ~   /|\\    \\|/   ~   \\|/      /|\\     /|\\   \\|/  ~  \\|/    /|\\   /|\\    \\|/   ~   \\|/      /|\\     /|\\    \\|/   ~   \\|/    /|\\  /|\\";
const WILDFLOWER_ROW_3 = "  ._|_.  ._|_.     ._|_.  ._|_.     ._|_.    ._|_.   ._|_. ._|_.   ._|_.  ._|_. ._|_.  ._|_.     ._|_.    ._|_.   ._|_.  ._|_.     ._|_.  ._|_. ._|_.";

export function FooterContact() {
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
        <SectionHeader
          index="05"
          label="CONTACT"
          countLabel="inquiries"
          headingId="contact-heading"
          title={
            <>
              Let&apos;s build something <em>memorable</em>.
            </>
          }
        />

        <div
          className="grid grid-cols-1 items-end md:grid-cols-12"
          style={{ gap: "calc(4 * var(--cell-h)) calc(4 * var(--cell-w))" }}
        >
          <div
            className="flex flex-col md:col-span-7"
            style={{ gap: "calc(3 * var(--cell-h))" }}
          >
            <CopyEmailButton email={SITE_INFO.contact.email} />

            <nav
              data-ascii-avoid="true"
              aria-label="Social links"
              className="flex w-fit flex-wrap gap-[calc(4*var(--cell-w))]"
            >
              {SITE_INFO.contact.socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  className="mono-body text-[var(--text-dim)] underline-offset-[6px] transition-colors duration-120 hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)] focus-visible:underline"
                >
                  {social.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Framed normal portrait with subtle dark-mode dim */}
          <div
            data-ascii-avoid="true"
            className="w-[180px] select-none border p-[calc(1*var(--cell-h))_calc(1*var(--cell-w))] sm:w-[200px] md:col-span-4 md:col-start-9 md:justify-self-end"
            style={{
              borderColor: "var(--hairline)",
              backgroundColor: "rgba(0, 0, 0, 0.85)",
            }}
          >
            <div
              className="relative aspect-[4/5] overflow-hidden border"
              style={{ borderColor: "var(--hairline)" }}
            >
              <Image
                src="/profile.jpg"
                alt="Portrait of Aakarsh Singh"
                width={400}
                height={500}
                unoptimized
                className="h-full w-full object-cover object-top brightness-[0.85] contrast-[1.04] transition-all duration-300 hover:brightness-95"
              />
            </div>
          </div>
        </div>

        {/* Colophon */}
        <div style={{ marginTop: "calc(8 * var(--cell-h))" }}>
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
            <span>Set in Gambetta &amp; Departure Mono · © 2026</span>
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
