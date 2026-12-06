import { DITHER_THUMBS } from "./dithered-thumbs";

export interface ProjectEntry {
  id: string;
  placeholderKey: string;
  title: string;
  description: string;
  role: string;
  year: string;
  stack: readonly string[];
  liveUrl: string;
  repoUrl: string;
  thumb: readonly string[];
  imageSrc: string;
  ditherMode: "Floyd-Steinberg" | "Bayer 4x4";
}

export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: "project-2",
    placeholderKey: "trace-ai-search",
    title: "Trace — AI Developer Search",
    description:
      "Full-stack agentic RAG search with 4-tier retrieval, 5-tier LLM fallback, 9,700+ indexed docs, sub-100 ms SSE, and 99.9% uptime.",
    role: "Creator & Full-Stack",
    year: "2026",
    stack: ["Next.js", "Node.js", "Express", "Puppeteer", "FlexSearch", "PostgreSQL"],
    liveUrl: "https://trace-search-engine-ku6b.vercel.app/",
    repoUrl: "",
    thumb: DITHER_THUMBS["project-2"],
    imageSrc: "/trace.png",
    ditherMode: "Bayer 4x4",
  },
  {
    id: "project-1",
    placeholderKey: "yuno",
    title: "Yuno",
    description:
      "Geospatial social discovery with real-time radius matching for 1k+ daily location queries and PostGIS batching (+48% faster matches).",
    role: "Creator & Full-Stack",
    year: "2025",
    stack: ["Next.js", "Node.js", "PostgreSQL", "PostGIS", "Socket.IO"],
    liveUrl: "https://frontend-nine-orcin-70.vercel.app/",
    repoUrl: "https://github.com/aakarsh12x/Yuno-GeoSpatial-Social-Media",
    thumb: DITHER_THUMBS["project-1"],
    imageSrc: "/yuno.png",
    ditherMode: "Floyd-Steinberg",
  },
  {
    id: "project-3",
    placeholderKey: "money-map",
    title: "Money Map",
    description:
      "AI personal finance tracker with Gemini expense classification across 1,000+ transactions and 40% faster Next.js prefetching.",
    role: "Creator & Full-Stack",
    year: "2025",
    stack: ["Next.js", "Node.js", "PostgreSQL", "Gemini API", "Tailwind CSS"],
    liveUrl: "https://money-map-fnl.vercel.app",
    repoUrl: "https://github.com/aakarsh12x/MoneyMapFnl",
    thumb: DITHER_THUMBS["project-3"],
    imageSrc: "/money-map.png",
    ditherMode: "Floyd-Steinberg",
  },
] as const;
