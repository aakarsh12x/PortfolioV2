"use client";

import { useEffect, useState } from "react";
import { SITE_INFO } from "@/content/site";

const WILDFLOWER_BORDER = [
  "    ⚘      ✿         *      ❀         ⚘        ✿       *     ❀       ⚘",
  "   \\|/    /|\\   ~   /|\\    \\|/   ~   \\|/      /|\\     /|\\   \\|/  ~  \\|/",
  "  ._|_.  ._|_.     ._|_.  ._|_.     ._|_.    ._|_.   ._|_. ._|_.   ._|_.",
].join("\n");

export function FooterContact() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_INFO.contact.email);
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-28"
    >
      <pre
        aria-hidden="true"
        className="font-mono-ui mb-0 select-none overflow-hidden whitespace-pre text-[10px] leading-[1.2] sm:text-xs"
        style={{ color: "var(--leaf-a)" }}
      >
        {WILDFLOWER_BORDER}
      </pre>

      <div
        className="editorial-surface p-6 sm:p-10"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p
              className="font-mono-ui mb-3 text-xs uppercase tracking-[0.14em]"
              style={{ color: "var(--bloom)" }}
            >
              CONTACT &amp; INQUIRIES
            </p>
            <h2
              id="contact-heading"
              className="font-serif-display max-w-xl text-4xl leading-[1.02] text-[var(--text)] sm:text-6xl"
            >
              {SITE_INFO.contact.headline}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copyEmail}
                className="font-mono-ui cursor-pointer border px-4 py-2 text-xs transition-colors hover:border-[var(--stem)] sm:text-sm"
                style={{
                  borderColor: "var(--hairline)",
                  backgroundColor: "rgba(0, 0, 0, 0.72)",
                  color: "var(--text)",
                }}
              >
                {SITE_INFO.contact.email} · [ Copy ]
              </button>

              <span
                role="status"
                aria-live="polite"
                className="font-mono-ui text-xs"
                style={{
                  color: copied ? "var(--bloom-hi)" : "transparent",
                }}
              >
                {copied ? "Copied to clipboard" : ""}
              </span>
            </div>

            <nav aria-label="Social links" className="flex flex-wrap gap-4">
              {SITE_INFO.contact.socials.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  className="font-mono-ui text-xs uppercase tracking-[0.08em] text-[var(--text-dim)] transition-colors hover:text-[var(--text)] sm:text-sm"
                >
                  {social.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div
          className="font-mono-ui mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[11px]"
          style={{ borderColor: "var(--hairline)", color: "var(--text-dim)" }}
        >
          <span>© 2026 AAKARSH SINGH</span>
          <span>CYBER-BOTANICAL EDITION · NO TRACKING</span>
        </div>
      </div>
    </footer>
  );
}

