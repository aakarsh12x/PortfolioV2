import Image from "next/image";
import { Meadow } from "./Meadow";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { SITE_INFO } from "@/content/site";
import styles from "./AboutSection.module.css";

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className={styles.woodland}>
      <Meadow />
      <div className={`wrap chapter ${styles.about}`}>
        <div className={styles.bio}>
          <h2 className="section-title" id="about-heading">About me</h2>
          <p className={styles.intro}>
            I’m Aakarsh, a developer from Lucknow studying IT at IIIT Bhopal, class of 2027.
          </p>
          <p>
            At Merlin AI, I split my time between building tools for my teammates and shipping features in the mobile app. On campus, I’m vice president of the Entrepreneurship Cell, where I bring founders and students together.
          </p>
          <details>
            <summary>Tools I work with <Plus aria-hidden size={20} /></summary>
            <dl>
              {SITE_INFO.about.stackGroups.map(({ label, items }) => (
                <div key={label}><dt>{label}</dt><dd>{items.join(", ")}</dd></div>
              ))}
            </dl>
          </details>
          <details>
            <summary>Highlights <Plus aria-hidden size={20} /></summary>
            <ul>
              <li>I placed second among 500+ participants at Google Ideathon with an AI weather app.</li>
              <li>I made a menu button easier to use with a screen reader in <a href="https://github.com/heroui-inc/heroui/pull/6388" target="_blank" rel="noreferrer">HeroUI</a>.</li>
              <li>I’ve solved 800+ problems on <a href={SITE_INFO.contact.leetcode} target="_blank" rel="noreferrer">LeetCode</a> and CodeChef, where I earned three stars.</li>
            </ul>
          </details>
          <Link href="/garden" className={styles.garden}>Visit my ASCII garden <ArrowUpRight size={18} aria-hidden /></Link>
        </div>
        <figure className={styles.photo}>
          <Image src="/profile.jpg" width={640} height={640} alt="Aakarsh Singh" loading="eager" fetchPriority="low" />
        </figure>
      </div>
    </section>
  );
}
