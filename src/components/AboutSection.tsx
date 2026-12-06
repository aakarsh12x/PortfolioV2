import { SITE_INFO } from "@/content/site";
import { SectionHeader } from "./SectionHeader";

export function AboutSection() {
  const { education } = SITE_INFO.about;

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
        index="03"
        label="ABOUT"
        countLabel="education & bio"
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
        {/* Left cols 1-5 sticky: Education */}
        <div
          className="flex flex-col lg:sticky lg:top-[calc(12*var(--cell-h))] lg:col-span-5 lg:self-start"
          style={{ gap: "calc(2 * var(--cell-h))" }}
        >
          <div data-ascii-avoid="true">
            <div
              className="hairline-dashed mb-[calc(2*var(--cell-h))]"
              aria-hidden="true"
            />
            <div
              className="mono-micro flex items-center justify-between gap-[calc(2*var(--cell-w))]"
              style={{ color: "var(--text-dim)" }}
            >
              <span>EDUCATION</span>
              <span>{education.period}</span>
            </div>

            <h3 className="row-title mt-[calc(2*var(--cell-h))] text-[var(--text)]">
              {education.institution}
            </h3>

            <p className="display-lead mt-[calc(1*var(--cell-h))] text-[var(--text)]">
              <em>{education.degree}</em>
            </p>
          </div>

          <div data-ascii-avoid="true">
            <div
              className="hairline-dashed mb-[calc(2*var(--cell-h))]"
              aria-hidden="true"
            />
            <h4
              className="mono-micro mb-[calc(1.5*var(--cell-h))]"
              style={{ color: "var(--text-dim)" }}
            >
              RELEVANT COURSEWORK
            </h4>
            <ul className="space-y-[calc(0.5*var(--cell-h))]">
              {education.coursework.map((course) => (
                <li
                  key={course}
                  className="mono-body flex items-baseline gap-[calc(2*var(--cell-w))]"
                  style={{ color: "var(--text-dim)" }}
                >
                  <span aria-hidden="true">-</span>
                  <span className="text-[var(--text)]">{course}</span>
                </li>
              ))}
            </ul>
            <div
              className="hairline-dashed mt-[calc(2*var(--cell-h))]"
              aria-hidden="true"
            />
          </div>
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

