import { SITE_INFO } from "@/content/site";
import { SectionHeader } from "./SectionHeader";

export function ExperienceSection() {
  const { experience } = SITE_INFO;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="content-col"
      style={{
        paddingTop: "calc(12 * var(--cell-h))",
        paddingBottom: "calc(12 * var(--cell-h))",
      }}
    >
      <SectionHeader
        index="01"
        label="EXPERIENCE"
        countLabel={`${experience.length} roles`}
        headingId="experience-heading"
        title={
          <>
            Work <em>Experience</em>
          </>
        }
      />

      <ol
        className="section-scrim"
        style={
          {
            "--scrim-x": "46%",
            "--scrim-y": "50%",
          } as React.CSSProperties
        }
      >
        {experience.map((item, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          return (
            <li key={`${item.company}-${item.period}`}>
              <div className="hairline-dashed" aria-hidden="true" />

              <div
                className="grid grid-cols-1 gap-x-[calc(4*var(--cell-w))] gap-y-[calc(2*var(--cell-h))] md:grid-cols-12"
                style={{
                  paddingTop: "calc(3 * var(--cell-h))",
                  paddingBottom: "calc(3 * var(--cell-h))",
                }}
              >
                {/* Left: index + company + role + dates */}
                <div
                  data-ascii-avoid="true"
                  className="md:col-span-5"
                >
                  <div
                    className="mono-micro flex items-center gap-[calc(2*var(--cell-w))]"
                    style={{ color: "var(--text-dim)" }}
                  >
                    <span>{num}</span>
                    <span>·</span>
                    <span>{item.period}</span>
                  </div>

                  <h3 className="row-title mt-[calc(1*var(--cell-h))] text-[var(--text)]">
                    {item.company}
                  </h3>

                  <p
                    className="mono-body mt-[calc(0.5*var(--cell-h))]"
                    style={{ color: "var(--text-dim)" }}
                  >
                    {item.role} · {item.location}
                  </p>
                </div>

                {/* Right: concrete impact bullets */}
                <ul
                  data-ascii-avoid="true"
                  className="space-y-[calc(1*var(--cell-h))] md:col-span-7"
                >
                  {item.bullets.map((b, bIdx) => (
                    <li
                      key={bIdx}
                      className="mono-body flex items-baseline gap-[calc(2*var(--cell-w))]"
                      style={{ color: "var(--text-dim)" }}
                    >
                      <span aria-hidden="true">-</span>
                      <span className="text-[var(--text)]">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {idx === experience.length - 1 && (
                <div className="hairline-dashed" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

