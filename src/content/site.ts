export const SITE_INFO = {
  name: "Aakarsh Singh",
  firstName: "Aakarsh",
  lastName: "Singh",
  location: "Lucknow, IN",
  experience: [
    {
      id: "foyer",
      company: "Foyer Tech",
      role: "Software Development Engineer Intern",
      period: "Sep 2026 – Present",
      summary:
        "I built Merlin Agent so 60+ teammates could find answers across Slack, email and code. It completed 99% of 5,643 tracked runs. Running permission checks in parallel brought median Slack search time down from nine seconds to two.",
      detail:
        "I was also the sole engineer on Cadence, which gives coding assistants access to 112 media models, and Loupe, a creator search tool that replaced the team’s spreadsheets.",
      point: [51.8, 16.3],
    },
    {
      id: "faym",
      company: "Faym",
      role: "Software Development Engineer Intern",
      period: "Jul – Aug 2026",
      summary:
        "I cut load times by 79% by processing over 100 million MongoDB documents in parallel. I also built a system that flags suspicious transactions and account activity across a platform with 7.5 million users.",
      detail: "",
      point: [25.5, 25.1],
    },
    {
      id: "cherry",
      company: "Cherrie Date",
      role: "Founding Engineer",
      period: "Jan – Jun 2026",
      summary:
        "As Cherry’s only engineer, I built the dating app, website and backend. The app reached 10,000 monthly users. To suggest matches, I compared profiles across 37 personality traits and factored in distance.",
      detail:
        "The backend handled 250,000 nearby searches a day in under 200 ms at peak traffic. Caching and batching requests cut the AWS bill by 60%.",
      point: [66.3, 39.8],
    },
    {
      id: "aitreya",
      company: "Aitreya Tech Solutions",
      role: "Software Development Engineer Intern",
      period: "Oct – Dec 2025",
      summary:
        "I built live chat for 5,000 simultaneous users on Alumns with React, Socket.IO and MongoDB. Adding an AI assistant that could follow the conversation increased engagement by 25%.",
      detail: "",
      point: [14.4, 62.1],
    },
    {
      id: "wvintech",
      company: "Wvintech Solution",
      role: "Full-stack Developer",
      period: "Mar – Aug 2025",
      summary:
        "I built Péče, a school management system for Wvintech in Malaysia that protected 15,000 records. Better indexing and connection pooling cut database latency by 35%, and automated releases shortened deployment time by 30%.",
      detail: "",
      point: [51.4, 86],
    },
  ],
  about: {
    stackGroups: [
      { label: "Languages", items: ["TypeScript", "JavaScript", "Java", "SQL"] },
      { label: "Interfaces", items: ["React", "Next.js", "React Native", "Tailwind CSS"] },
      { label: "Backend", items: ["Node.js", "Express", "Socket.IO", "Zod"] },
      { label: "Data", items: ["PostgreSQL", "MongoDB", "SQLite", "Redis"] },
      { label: "Cloud", items: ["Google Cloud", "AWS", "Cloudflare", "Docker", "Kubernetes"] },
      { label: "AI", items: ["MCP", "RAG", "OpenAI", "Anthropic", "Gemini", "Vercel AI SDK"] },
    ],
  },
  contact: {
    email: "singhaakarsh28@gmail.com",
    socials: [
      { label: "GitHub", href: "https://github.com/aakarsh12x", key: "github" },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/aakarsh-singh-b27a5228b",
        key: "linkedin",
      },
    ],
    leetcode: "https://leetcode.com/u/aakarsh1212/",
  },
} as const;
