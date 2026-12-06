"use client";

import { useEffect, useState } from "react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div
      data-ascii-avoid="true"
      className="flex w-fit flex-wrap items-center gap-[calc(3*var(--cell-w))]"
    >
      <button
        type="button"
        onClick={copyEmail}
        className="mono-body cursor-pointer bg-transparent text-left text-[var(--text)] underline-offset-[6px] transition-colors duration-120 hover:text-[var(--bloom)] hover:underline hover:decoration-[var(--bloom)] focus-visible:text-[var(--bloom)] focus-visible:underline"
      >
        {email}
      </button>

      <span
        role="status"
        aria-live="polite"
        className="mono-micro transition-opacity"
        style={{
          color: copied ? "var(--bloom)" : "var(--text-dim)",
          opacity: copied ? 1 : 0,
        }}
      >
        {copied ? "copied" : ""}
      </span>
    </div>
  );
}
