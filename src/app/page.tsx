import { TimeOfDay } from "@/components/TimeOfDay";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";
import { ExperienceSection } from "@/components/ExperienceSection";
import { AboutSection } from "@/components/AboutSection";
import { FooterContact } from "@/components/FooterContact";

export default function Home() {
  return (
    <TimeOfDay>
      <a className="skip" href="#experience">Skip to experience</a>
      <Hero />
      <main>
        <ExperienceSection />
        <Work />
        <AboutSection />
      </main>
      <FooterContact />
    </TimeOfDay>
  );
}
