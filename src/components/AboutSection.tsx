import { SITE_INFO } from "@/content/site";
import { ContribCanvas } from "./ContribCanvas";
import { SectionHeader } from "./SectionHeader";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="content-col"
      style={{
        paddingTop: "calc(12 * var(--cell-h))",
        paddingBottom: "calc(12 * var(--cell-h))",
      }}
    >
      <SectionHeader
        index="02"
        label="ABOUT"
        countLabel="background"
        headingId="about-heading"
        title={
          <>
            About &amp; <em>Systems</em>
          </>
        }
      />

      <div
        className="section-scrim grid grid-cols-1 lg:grid-cols-12"
        style={
          {
            gap: "calc(4 * var(--cell-h)) calc(4 * var(--cell-w))",
            "--scrim-x": "52%",
            "--scrim-y": "50%",
          } as React.CSSProperties
        }
      >
        {/* Left cols 1-5 sticky: 52x7 Contribution Garden */}
        <div className="lg:sticky lg:top-[calc(12*var(--cell-h))] lg:col-span-5 lg:self-start">
          <ContribCanvas />
        </div>

        {/* Right cols 7-12: Bio, Stack dotted leaders, Experience, Achievements */}
        <div
          className="flex flex-col lg:col-span-6 lg:col-start-7"
          style={{ gap: "calc(4 * var(--cell-h))" }}
        >
          {/* Bio: 2 paragraphs, display roman 19px, max 52ch */}
          <div
            data-ascii-avoid="true"
            className="max-w-[52ch] space-y-[calc(2*var(--cell-h))]"
          >
            {SITE_INFO.about.bioParagraphs.map((para, i) => (
              <p key={i} className="display-lead text-[var(--text)]">
                {para}
              </p>
            ))}
          </div>

          {/* Stack: dotted-leader lines */}
          <div data-ascii-avoid="true">
            <h3
              className="mono-micro mb-[calc(2*var(--cell-h))]"
              style={{ color: "var(--text-dim)" }}
            >
              SYSTEM STACK
            </h3>
            <ul className="space-y-[calc(1*var(--cell-h))]">
              {SITE_INFO.about.stackGroups.map((group) => (
                <li
                  key={group.label}
                  className="mono-body flex flex-wrap items-baseline gap-x-[calc(2*var(--cell-w))] overflow-hidden"
                >
                  <span
                    className="shrink-0"
                    style={{ color: "var(--text-dim)" }}
                  >
                    {group.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden min-w-[20px] flex-1 border-b border-dotted sm:block"
                    style={{ borderColor: "var(--hairline)" }}
                  />
                  <span className="text-[var(--text)] sm:text-right">
                    {group.items.join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Experience */}
          <div data-ascii-avoid="true">
            <h3
              className="mono-micro mb-[calc(2*var(--cell-h))]"
              style={{ color: "var(--text-dim)" }}
            >
              EXPERIENCE
            </h3>
            <ul className="space-y-[calc(2*var(--cell-h))]">
              {SITE_INFO.about.experience.map((exp) => (
                <li key={`${exp.company}-${exp.period}`}>
                  <div className="mono-body flex flex-wrap items-baseline justify-between gap-x-[calc(2*var(--cell-w))]">
                    <span className="text-[var(--text)]">
                      {exp.role} · {exp.company}
                    </span>
                    <span
                      className="mono-micro"
                      style={{ color: "var(--text-dim)" }}
                    >
                      {exp.period}
                    </span>
                  </div>
                  <p
                    className="mono-body"
                    style={{ color: "var(--text-dim)" }}
                  >
                    {exp.highlight}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Achievements */}
          <div data-ascii-avoid="true">
            <h3
              className="mono-micro mb-[calc(2*var(--cell-h))]"
              style={{ color: "var(--text-dim)" }}
            >
              ACHIEVEMENTS
            </h3>
            <ol className="space-y-[calc(1*var(--cell-h))]">
              {SITE_INFO.about.achievements.map((item) => (
                <li
                  key={item.id}
                  className="mono-body flex items-baseline gap-[calc(2*var(--cell-w))]"
                >
                  <span style={{ color: "var(--text-dim)" }}>{item.id}</span>
                  <span className="text-[var(--text)]">{item.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

