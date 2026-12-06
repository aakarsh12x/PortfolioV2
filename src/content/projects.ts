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
  imageSrc?: string;
  ditherMode: "Floyd-Steinberg" | "Bayer 4x4";
}

const MEERKAT_THUMB: readonly string[] = [
  "  +--------------------------------------------------+  ",
  "  | MEERKAT // 4-STAGE VECTOR + WAVE MATCH ENGINE    |  ",
  "  +--------------------------------------------------+  ",
  "  |                                                  |  ",
  "  |  [halfvec HNSW] ---> [PostGIS ST_DWithin]        |  ",
  "  |         |                                        |  ",
  "  |         v                                        |  ",
  "  |  [IDF Harmonic] ---> [Exposure / Recency]        |  ",
  "  |         |                                        |  ",
  "  |         v                                        |  ",
  "  |  [MMR Re-rank]  ---> [Wave: Kalman 37-Dim]       |  ",
  "  |         |                                        |  ",
  "  |         v                                        |  ",
  "  |  u0 *--------* v2    Gale-Shapley Deferred       |  ",
  "  |  u1 *--------* v0    Acceptance Market Clearing  |  ",
  "  |  u2 *--------* v1                                |  ",
  "  |                                                  |  ",
  "  +--------------------------------------------------+  ",
];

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
    id: "project-4",
    placeholderKey: "meerkat",
    title: "Meerkat",
    description:
      "TypeScript vector & geospatial matchmaking engine: 4-stage pgvector/PostGIS pipeline, Kalman persona state, MMR diversity, and Gale-Shapley allocation.",
    role: "Creator & Systems",
    year: "2026",
    stack: ["TypeScript", "PostgreSQL", "pgvector", "PostGIS", "pg_trgm"],
    liveUrl: "",
    repoUrl: "https://github.com/aakarsh12x/meerkat",
    thumb: MEERKAT_THUMB,
    ditherMode: "Bayer 4x4",
  },
] as const;
