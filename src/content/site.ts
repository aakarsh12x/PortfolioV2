export const SITE_INFO = {
  name: "Aakarsh Singh",
  firstName: "Aakarsh",
  lastName: "Singh",
  location: "Lucknow, IN",
  experience: [
    {
      id: "foyer",
      company: "Foyer Tech",
      products: ["Merlin AI", "Thine"],
      role: "Software Development Engineer Intern",
      period: "Sep 2026 – Present",
      summary:
        "I rebuilt and launched the Merlin AI mobile app in React Native. I also built Merlin Agent for 60+ teammates to search Slack, Gmail and GitHub. Running permission checks in parallel cut median Slack search time from nine seconds to two.",
      productWork:
        "For Thine, I built the resource library, added video reviews to the AI notetaker page and set up tracking for App Store links.",
      detail:
        "I was the sole engineer on Cadence, which connects coding assistants to 112 media models, and Loupe, a creator search tool that replaced the team’s spreadsheets.",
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
        "As Cherry’s only engineer, I built the React Native app, Next.js website and Node.js backend for 10,000+ monthly users. To suggest matches, I compared profiles across 37 personality traits and factored in distance.",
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
  skills: {
    ai: [
      {
        label: "AI agents & permissions",
        description:
          "Merlin Agent checks who can read a document before using it in an answer. It completed 99% of 5,643 tracked runs.",
      },
      {
        label: "MCP servers & tool calling",
        description:
          "I built Cadence, a Model Context Protocol server that gives Claude Code and Codex 47 tools for video, image and audio generation.",
      },
      {
        label: "LLM routing & prompt caching",
        description:
          "My router sent fewer than 15% of 25,900+ Slack events to the main model. Standardized prompts and tool schemas led to an 85% cache hit rate.",
      },
      {
        label: "Retrieval-augmented generation (RAG)",
        description:
          "Trace searches 9,700+ documents and the live web. I used Llama 3.1 to stream answers with inline citations.",
      },
      {
        label: "Semantic search & recommendations",
        description:
          "For Cherry, I encoded each profile as a vector of 37 weighted personality traits, then ranked matches by similarity and distance.",
      },
    ],
    stack: [
      { label: "AI models & SDKs", items: ["OpenAI", "Anthropic", "Gemini", "Vercel AI SDK", "Llama 3.1"] },
      { label: "Web & mobile", items: ["TypeScript", "JavaScript", "React", "Next.js", "React Native", "Tailwind CSS"] },
      { label: "Backend & real-time systems", items: ["Node.js", "Express", "Java", "REST APIs", "Socket.IO", "WebSockets", "Zod"] },
      { label: "Databases & search", items: ["SQL", "PostgreSQL", "MongoDB", "SQLite", "Redis", "PostGIS", "pgvector", "FlexSearch"] },
      { label: "Cloud, testing & delivery", items: ["Google Cloud", "AWS", "Cloudflare", "Docker", "Kubernetes", "GitHub Actions", "Vitest"] },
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
