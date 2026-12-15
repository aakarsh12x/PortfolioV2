import { ArrowUp, ArrowUpRight } from "lucide-react";
import { SITE_INFO } from "@/content/site";
import { Desk } from "./Desk";
import { TimeSwitch } from "./TimeOfDay";
import { CopyEmailButton } from "./CopyEmailButton";
import styles from "./FooterContact.module.css";

export function FooterContact() {
  const { email, socials } = SITE_INFO.contact;
  return (
    <footer id="contact" className={styles.footer} aria-labelledby="contact-heading">
      <Desk />
      <div className={`wrap ${styles.inner}`}>
        <h2 id="contact-heading">Let’s talk.</h2>
        <div className={styles.email}>
          <a href={`mailto:${email}`}><span id="contact-email">{email}</span>
            <ArrowUpRight strokeWidth={1.7} aria-hidden="true" />
          </a>
          <CopyEmailButton email={email} />
        </div>
        <div className={styles.colophon}>
          <span>© {new Date().getFullYear()} Aakarsh Singh</span>
          <nav aria-label="Social profiles">
            {socials.map(({ key, label, href }) => (
              <a key={key} href={href} target="_blank" rel="noreferrer">
                {label} <ArrowUpRight size={17} aria-hidden />
              </a>
            ))}
          </nav>
          <a href="#top">Back to top <ArrowUp size={18} aria-hidden /></a>
          <TimeSwitch label="Evening mode" />
        </div>
      </div>
    </footer>
  );
}
