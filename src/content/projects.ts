export const PROJECTS = [
  {
    id: "trace",
    title: "Trace",
    description:
      "A search engine for developers. Trace searches 9,700+ indexed documents in 2–5 ms, then checks the live web and writes an answer with links to its sources.",
    year: "2026",
    stack: ["Next.js", "Express", "FlexSearch", "PostgreSQL", "Llama 3.1"],
    liveUrl: "https://trace-search-engine-ku6b.vercel.app/",
    repoUrl: "https://github.com/aakarsh12x/TraceSearchEngine",
    imageSrc: "/trace.png",
  },
  {
    id: "yuno",
    title: "Yuno",
    description:
      "Find people nearby in real time. I batched location queries in PostGIS to make matches 48% faster across 1,000+ daily searches.",
    year: "2025",
    stack: ["Next.js", "Node.js", "PostgreSQL", "PostGIS", "Socket.IO"],
    liveUrl: "https://frontend-nine-orcin-70.vercel.app/",
    repoUrl: "https://github.com/aakarsh12x/Yuno-GeoSpatial-Social-Media",
    imageSrc: "/yuno.png",
  },
  {
    id: "meerkat",
    title: "Meerkat",
    description:
      "A matchmaking engine that weighs distance and shared interests, then uses both people’s preferences to pair them up.",
    year: "2026",
    stack: ["TypeScript", "PostgreSQL", "pgvector", "PostGIS", "pg_trgm"],
    liveUrl: "",
    repoUrl: "https://github.com/aakarsh12x/meerkat",
    imageSrc: "",
  },
] as const;
