export interface SpecimenAnnotation {
  id: string;
  latin: string;
  skill: string;
  /** Anchor coordinate inside specimen viewport in percent [x, y] */
  anchor: readonly [number, number];
}

export const SITE_INFO = {
  name: "Aakarsh Singh",
  monogram: [
    " ▄███▄  ▄████",
    " █   █  ▀█▄  ",
    " █████    ▀█▄",
    " █   █  ████▀",
  ] as const,
  heroBadge: "// FULL-STACK ENGINEER & BUILDER",
  heroSubhead: "real-time systems, AI-augmented products, clean interfaces",
  heroCta: "[ Explore Selected Work -> ]",
  about: {
    specimenFig: "Fig. 03 — Nodus realtimus",
    bio: "Full-stack and real-time systems engineer focused on resilient backends, low-latency event streams, and authored interfaces that hold up under production traffic.",
    philosophy:
      "Treat software like printmaking on a terminal grid: strip away ornament until only structure, timing, and legible signal remain.",
    stackGroups: [
      {
        label: "LANGUAGES",
        items: ["Java", "Python", "TS/JS", "Dart", "SQL"],
      },
      {
        label: "FRAMEWORKS",
        items: ["React", "Next.js", "Node", "Flutter"],
      },
      {
        label: "DATA & CACHE",
        items: ["MongoDB", "PostgreSQL", "Redis"],
      },
      {
        label: "INFRASTRUCTURE",
        items: ["AWS", "Docker"],
      },
    ],
    specimenAnnotations: [
      {
        id: "sp-1",
        latin: "Nodus realtimus",
        skill: "Socket.IO · WebSockets",
        anchor: [28, 22],
      },
      {
        id: "sp-2",
        latin: "Radix distribuens",
        skill: "PostgreSQL · Redis",
        anchor: [68, 46],
      },
      {
        id: "sp-3",
        latin: "Frons reactiva",
        skill: "Next.js · TypeScript",
        anchor: [24, 68],
      },
      {
        id: "sp-4",
        latin: "Stratum nubis",
        skill: "AWS · Docker",
        anchor: [66, 82],
      },
    ] satisfies readonly SpecimenAnnotation[],
  },
  contact: {
    headline: "Let's build something memorable",
    email: "{{EMAIL}}",
    socials: [
      { label: "[ GitHub ]", href: "{{GITHUB_URL}}", key: "github" },
      { label: "[ X / Twitter ]", href: "{{X_URL}}", key: "x" },
      { label: "[ LinkedIn ]", href: "{{LINKEDIN_URL}}", key: "linkedin" },
    ] as const,
  },
} as const;

