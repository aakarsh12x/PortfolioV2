import { EcosystemCanvas } from "@/components/EcosystemCanvas";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ExperienceSection } from "@/components/ExperienceSection";
import { Work } from "@/components/Work";
import { AboutSection } from "@/components/AboutSection";
import { Playground } from "@/components/Playground";
import { FooterContact } from "@/components/FooterContact";
import { GridOverlay } from "@/components/GridOverlay";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip text-[var(--text)]">
      <EcosystemCanvas />
      <GridOverlay />

      <a
        href="#main-content"
        className="mono-micro sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-[var(--text)] focus:bg-[var(--bg)] focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="relative z-10">
        <Hero />
        <ExperienceSection />
        <Work />
        <AboutSection />
        <Playground />
      </main>

      <div className="relative z-10">
        <FooterContact />
      </div>
    </div>
  );
}
