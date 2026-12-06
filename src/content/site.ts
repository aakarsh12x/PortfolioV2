export interface ExperienceEntry {
  company: string;
  role: string;
  location: string;
  period: string;
  bullets: readonly string[];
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
      "I build products people actually use — 2 E2E launches, 30M+ users scaled.",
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
    primaryCta: "[ Experience -> ]",
    githubCta: "[ GitHub ]",
    githubUrl: "https://github.com/aakarsh12x",
    contactCta: "[ Contact ]",
    roleTitle: "FULL-STACK & AI SYSTEMS ENGINEER",
    availability: "IIIT BHOPAL '27",
  },
  experience: [
    {
      company: "Foyer Tech (Merlin AI & Thine)",
      role: "Software Development Engineer Intern",
      location: "Bengaluru · On-site",
      period: "Sep 2026 – Present",
      bullets: [
        "Shipped a Pi-based AI employee agent adopted across the entire organization.",
        "Built core React features for Merlin AI, scaling architecture from 0 to 2M+ active users across 15+ features.",
        "Engineered AI context layer and agentic tooling for autonomous multi-step execution (+23% engagement).",
      ],
    },
    {
      company: "Faym",
      role: "Software Development Engineer Intern",
      location: "Gurugram · On-site",
      period: "Jul – Aug 2026",
      bullets: [
        "Architected multithreaded query pipelines across 100M+ documents, cutting data load times by 79%.",
        "Implemented anomaly and fraud detection across user and transaction streams for 7.5M+ users.",
      ],
    },
    {
      company: "CherrieDate Pvt Ltd",
      role: "Founding Engineer",
      location: "Bengaluru · Full-time",
      period: "Jan – Jun 2026",
      bullets: [
        "Launched consumer platform end-to-end (Next.js, React Native, MongoDB geospatial, Node/AWS) to 10k+ MAU at sub-200 ms latency and 250k+ daily requests.",
        "Built ELO recommendation engine (+35% matches) and cut monthly AWS costs by 60% via Redis caching and query batching.",
      ],
    },
    {
      company: "Aitreya Tech Solutions",
      role: "Software Development Engineer Intern",
      location: "Remote",
      period: "Oct – Dec 2025",
      bullets: [
        "Built production real-time chat system (React, Socket.IO, MongoDB) sustaining 5,000+ concurrent users.",
        "Integrated OpenAI assistant with prompt orchestration and context management (+25% engagement).",
      ],
    },
    {
      company: "Wvintech Solution Malaysia",
      role: "Full Stack Developer",
      location: "Remote",
      period: "Mar – Aug 2025",
      bullets: [
        "Shipped full-stack ERP microservices (React, Node.js, PostgreSQL) securing 15,000+ records.",
        "Cut RDS latency by 35% via indexing/pooling and automated CI/CD with AWS Lambda & GitHub Actions (-30% deploy cycle).",
      ],
    },
  ] satisfies readonly ExperienceEntry[],
  about: {
    education: {
      institution: "Indian Institute of Information Technology, Bhopal",
      shortName: "IIIT Bhopal",
      degree: "B.Tech in Information Technology",
      period: "2023 – 2027",
      coursework: [
        "Data Structures & Algorithms",
        "Operating Systems",
        "Database Management",
        "Computer Networks",
      ] as const,
    },
    bioParagraphs: [
      "Engineering student focused on distributed backends, real-time messaging, and agentic AI systems in production.",
      "Across internships and founding engineering roles, I have shipped consumer mobile/web products from zero and tuned systems handling millions of users.",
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
    headlineLead: "Bring me the problem that keeps",
    headlineEmphasis: "coming back.",
    subcopy:
      "Looking for product-minded engineering work with real ownership, demanding constraints, and people worth learning from.",
    email: "singhaakarsh28@gmail.com",
    socials: [
      { label: "[ GitHub -> ]", href: "https://github.com/aakarsh12x", key: "github" },
      {
        label: "[ LinkedIn -> ]",
        href: "https://www.linkedin.com/in/aakarsh-singh-b27a5228b",
        key: "linkedin",
      },
      { label: "[ LeetCode -> ]", href: "{{LEETCODE_URL}}", key: "leetcode" },
    ] as const,
  },
} as const;
