import type { ReactNode } from "react";

interface SectionHeaderProps {
  index: string;
  label: string;
  countLabel: string;
  headingId: string;
  title: ReactNode;
}

export function SectionHeader({
  index,
  label,
  countLabel,
  headingId,
  title,
}: SectionHeaderProps) {
  return (
    <header style={{ marginBottom: "calc(8 * var(--cell-h))" }}>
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
          {index} ─ {label}
        </span>
        <span
          data-ascii-avoid="true"
          className="mono-micro"
          style={{ color: "var(--text-dim)" }}
        >
          ({countLabel})
        </span>
      </div>

      <h2
        id={headingId}
        data-ascii-avoid="true"
        className="section-h2 inline-block text-[var(--text)]"
        style={{ marginTop: "calc(4 * var(--cell-h))" }}
      >
        {title}
      </h2>
    </header>
  );
}

