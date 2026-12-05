import { SITE_INFO } from "@/content/site";
import { CopyEmailButton } from "./CopyEmailButton";

const WILDFLOWER_ROW_1 = "    +      @         *      0         +        @       *     0       +      @     *      0         +        @       *      0        +      @    *";
const WILDFLOWER_ROW_2 = "   \\|/    /|\\   ~   /|\\    \\|/   ~   \\|/      /|\\     /|\\   \\|/  ~  \\|/    /|\\   /|\\    \\|/   ~   \\|/      /|\\     /|\\    \\|/   ~   \\|/    /|\\  /|\\";
const WILDFLOWER_ROW_3 = "  ._|_.  ._|_.     ._|_.  ._|_.     ._|_.    ._|_.   ._|_. ._|_.   ._|_.  ._|_. ._|_.  ._|_.     ._|_.    ._|_.   ._|_.  ._|_.     ._|_.  ._|_. ._|_.";

export function FooterContact() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pb-32"
    >
      <div
        aria-hidden="true"
        className="font-mono-ui select-none overflow-hidden whitespace-pre text-[11px] leading-[1.2]"
      >
        <div style={{ color: "var(--bloom)" }}>{WILDFLOWER_ROW_1}</div>
        <div style={{ color: "var(--leaf-b)" }}>{WILDFLOWER_ROW_2}</div>
        <div style={{ color: "var(--leaf-a)" }}>{WILDFLOWER_ROW_3}</div>
      </div>

      <div
        data-ascii-avoid="true"
        className="editorial-surface p-6 sm:p-10"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p
              className="mono-micro mb-3"
              style={{ color: "var(--bloom)" }}
            >
              CONTACT &amp; INQUIRIES
            </p>
            <h2
              id="contact-heading"
              className="section-h2 max-w-xl text-[var(--text)]"
            >
              Let&apos;s build something <em>memorable</em>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <CopyEmailButton email={SITE_INFO.contact.email} />

            <nav aria-label="Social links" className="flex flex-wrap gap-4">
              {SITE_INFO.contact.socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  className="mono-micro text-[var(--text-dim)] transition-colors hover:text-[var(--text)]"
                >
                  {social.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div
          className="mono-micro mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: "var(--hairline)", color: "var(--text-dim)" }}
        >
          <span>(C) 2026 AAKARSH SINGH</span>
          <span>CYBER-BOTANICAL EDITION · NO TRACKING</span>
        </div>
      </div>
    </footer>
  );
}
