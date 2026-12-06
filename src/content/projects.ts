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
    title: "AI Developer Search Engine",
    description:
      "Full-stack agentic RAG search with 4-tier retrieval, 5-tier LLM fallback, 9,700+ indexed docs, sub-100 ms SSE, and 99.9% uptime.",
    role: "Creator & Full-Stack",
    year: "2026",
    stack: ["Next.js", "Node.js", "Express", "Puppeteer", "FlexSearch", "PostgreSQL"],
    liveUrl: "{{PROJECT_1_LIVE_URL}}",
    repoUrl: "{{PROJECT_1_REPO_URL}}",
    thumb: DITHER_THUMBS["project-2"],
    imageSrc: "/trace.png",
    ditherMode: "Bayer 4x4",
  },
  {
    id: "project-1",
    placeholderKey: "{{PROJECT_2}}",
    title: "{{PROJECT_2_TITLE}}",
    description: "{{PROJECT_2_DESCRIPTION}}",
    role: "{{PROJECT_2_ROLE}}",
    year: "{{PROJECT_2_YEAR}}",
    stack: ["Next.js", "PostgreSQL", "PostGIS", "Socket.IO"],
    liveUrl: "{{PROJECT_2_LIVE_URL}}",
    repoUrl: "{{PROJECT_2_REPO_URL}}",
    thumb: DITHER_THUMBS["project-1"],
    imageSrc: "/yuno.png",
    ditherMode: "Floyd-Steinberg",
  },
  {
    id: "project-3",
    placeholderKey: "{{PROJECT_3}}",
    title: "{{PROJECT_3_TITLE}}",
    description: "{{PROJECT_3_DESCRIPTION}}",
    role: "{{PROJECT_3_ROLE}}",
    year: "{{PROJECT_3_YEAR}}",
    stack: ["React", "Node.js", "MongoDB", "Redis"],
    liveUrl: "{{PROJECT_3_LIVE_URL}}",
    repoUrl: "{{PROJECT_3_REPO_URL}}",
    thumb: DITHER_THUMBS["project-3"],
    imageSrc: "/money-map.png",
    ditherMode: "Floyd-Steinberg",
  },
  {
    id: "project-4",
    placeholderKey: "{{PROJECT_4}}",
    title: "{{PROJECT_4_TITLE}}",
    description: "{{PROJECT_4_DESCRIPTION}}",
    role: "{{PROJECT_4_ROLE}}",
    year: "{{PROJECT_4_YEAR}}",
    stack: ["Next.js", "Express", "Socket.IO", "AWS"],
    liveUrl: "{{PROJECT_4_LIVE_URL}}",
    repoUrl: "{{PROJECT_4_REPO_URL}}",
    thumb: DITHER_THUMBS["project-4"],
    imageSrc: "/fastq.png",
    ditherMode: "Bayer 4x4",
  },
] as const;
