import { EcosystemCanvas } from "@/components/EcosystemCanvas";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { AboutSpecimen } from "@/components/AboutSpecimen";
import { Playground } from "@/components/Playground";
import { FooterContact } from "@/components/FooterContact";

export default function Home() {
  return (
    <div className="relative min-h-screen text-[var(--text)]">
      <EcosystemCanvas />

      <a
        href="#main-content"
        className="font-mono-ui sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-[var(--text)] focus:bg-[var(--bg)] focus:px-3 focus:py-2 focus:text-xs"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="relative z-10">
        <Hero />
        <Work />
        <AboutSpecimen />
        <Playground />
      </main>

      <div className="relative z-10">
        <FooterContact />
      </div>
    </div>
  );
}
