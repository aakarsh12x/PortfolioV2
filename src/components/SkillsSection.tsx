import { ArrowDown } from "lucide-react";
import { SITE_INFO } from "@/content/site";
import styles from "./SkillsSection.module.css";

function SproutBot() {
  return (
    <svg viewBox="0 0 40 32" aria-hidden="true" className={styles.bot} shapeRendering="crispEdges">
      <path fill="#24334c" d="M12 27h7v4h-8v-3h1zm12 0h6v1h1v3h-8v-3h1zM18 5h2v6h-2z" />
      <path fill="#1f594a" d="M18 7h-6V6h-2V4H8V1h6v1h2v2h2zm2-1V3h2V2h2V1h6v3h-2v2h-4v1h-4z" />
      <path fill="#75ba41" d="M10 2h4v1h2v2h-4V4h-2zm11 3V4h2V3h2V2h4v1h-2v2z" />
      <path fill="#c4ec73" d="M10 2h3v1h-3zm15 0h3v1h-3z" />
      <path fill="#24334c" d="M8 12h2v-2h3V9h14v1h3v2h2v4h3v2h1v6h-2v2h-3v2H9v-2H6v-2H4v-6h1v-2h3z" />
      <path fill="#db5123" d="M6 18h3v6H6zm25 0h3v6h-3z" />
      <path fill="#ff9c32" d="M6 18h2v4H6zm26 0h2v4h-2z" />
      <path fill="#95a6b7" d="M10 13h2v-2h16v2h2v12h-2v1H12v-1h-2z" />
      <path fill="#fff4cd" d="M10 13h2v-2h15v2h2v10h-2v1H11v-1h-1z" />
      <path fill="#fffef2" d="M12 12h10v1H12zm-2 2h2v4h-2z" />
      <path fill="#172e43" d="M12 16h2v-2h12v2h2v6h-2v1H14v-1h-2z" />
      <path className={styles.eyes} fill="#82ffe4" d="M15 17h2v4h-2zm8 0h2v4h-2z" />
      <path fill="#ff8759" d="M13 20h2v1h-2zm12 0h2v1h-2z" />
      <path fill="#dde7ef" d="M13 28h4v1h-4zm12 0h4v1h-4z" />
    </svg>
  );
}

export function SkillsSection() {
  const { ai, stack } = SITE_INFO.skills;
  return (
    <section id="skills" className={`wrap chapter ${styles.skills}`} aria-labelledby="skills-heading">
      <div className={styles.heading}>
        <h2 id="skills-heading" className="section-title">Skills<SproutBot /></h2>
        <a href="#work">See projects <ArrowDown size={17} aria-hidden /></a>
      </div>
      <div className={styles.columns}>
        <div>
          <h3>AI engineering</h3>
          <dl>
            {ai.map(({ label, description }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3>Technical stack</h3>
          <dl>
            {stack.map(({ label, items }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <ul role="list">
                    {items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
