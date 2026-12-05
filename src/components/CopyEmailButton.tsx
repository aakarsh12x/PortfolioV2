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
        {email} · [ Copy ]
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
  );
}

