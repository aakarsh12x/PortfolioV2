export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  highlight: string;
}

export const SITE_INFO = {
  name: "Aakarsh Singh",
  firstName: "Aakarsh",
  lastName: "Singh",
  monogram: [
    " ▄███▄  ▄████",
    " █   █  ▀█▄  ",
    " █████    ▀█▄",
    " █   █  ████▀",
  ] as const,
  hero: {
    whoami: "$ whoami",
    positioning:
      "Built 2 E2E products & scaled AI/backend systems to 20M+ users.",
    stack: [
      "Java",
      "Python",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "Redis",
      "AWS",
    ] as const,
    primaryCta: "[ Selected work -> ]",
    githubCta: "[ GitHub ]",
    githubUrl: "{{GITHUB_URL}}",
    contactCta: "[ Contact ]",
    roleTitle: "FULL-STACK & AI SYSTEMS ENGINEER",
    availability: "IIIT BHOPAL '27",
  },
  about: {
    bioParagraphs: [
      "B.Tech in Information Technology at IIIT Bhopal (2023–2027). Currently SDE Intern at Foyer Tech building Merlin AI and Thine—scaling React architecture to 2M+ active users and backends serving 3,000 req/s.",
      "Previously Founding Engineer at CherrieDate (10k+ MAU, sub-200ms latency, -60% AWS spend) and SDE Intern at Faym (100M+ document pipelines, 7.5M+ users).",
    ] as const,
    stackGroups: [
      {
        label: "Languages",
        items: ["Java", "Python", "TypeScript", "JavaScript", "SQL"],
      },
      {
        label: "Frontend",
        items: ["React", "Next.js", "React Native", "Tailwind CSS"],
      },
      {
        label: "Backend & AI",
        items: ["Node.js", "Express", "Socket.IO", "RAG", "AI Agents"],
      },
      {
        label: "Data",
        items: ["PostgreSQL", "MongoDB", "Redis", "Amazon RDS"],
      },
      {
        label: "Cloud & Ops",
        items: ["AWS (EC2, RDS, S3)", "Docker", "Kubernetes", "CI/CD"],
      },
    ],
    experience: [
      {
        company: "Foyer Tech (Merlin AI & Thine)",
        role: "SDE Intern",
        period: "Sep 2026 – Present",
        highlight: "0→2M+ users, agentic tooling (+23% engagement), 3k req/s (-20% latency)",
      },
      {
        company: "Faym",
        role: "SDE Intern",
        period: "Jul – Aug 2026",
        highlight: "100M+ doc pipelines (-79% load time), fraud detection across 7.5M+ users",
      },
      {
        company: "CherrieDate Pvt Ltd",
        role: "Founding Engineer",
        period: "Jan – Jun 2026",
        highlight: "10k+ MAU E2E launch, 250k+ daily reqs, +35% ELO matches, -60% AWS spend",
      },
      {
        company: "Aitreya Tech Solutions",
        role: "SDE Intern",
        period: "Oct – Dec 2025",
        highlight: "Real-time Socket.IO chat (5,000+ concurrent) & OpenAI workflow assistant",
      },
      {
        company: "Wvintech Solution Malaysia",
        role: "Full Stack Developer",
        period: "Mar – Aug 2025",
        highlight: "ERP microservices (15k+ records), -35% RDS latency, CI/CD with AWS Lambda",
      },
    ] satisfies readonly ExperienceEntry[],
    achievements: [
      {
        id: "01",
        text: "First Runner-Up, Google Ideathon — 2nd of 500+ for AI weather app.",
      },
      {
        id: "02",
        text: "Open-Source Contributor — Merged PR #6388 into HeroUI.",
      },
      {
        id: "03",
        text: "CodeChef 3-Star (Max 1774, global rank < 300) · 800+ DSA solved.",
      },
    ] as const,
  },
  contact: {
    email: "singhaakarsh28@gmail.com",
    socials: [
      { label: "[ GitHub ]", href: "{{GITHUB_URL}}", key: "github" },
      {
        label: "[ LinkedIn ]",
        href: "https://www.linkedin.com/in/aakarsh-singh-b27a5228b",
        key: "linkedin",
      },
      { label: "[ LeetCode ]", href: "{{LEETCODE_URL}}", key: "leetcode" },
    ] as const,
  },
} as const;
