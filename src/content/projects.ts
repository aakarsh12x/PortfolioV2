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
  ditherMode: "Floyd-Steinberg" | "Bayer 4x4";
}

export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: "project-1",
    placeholderKey: "{{PROJECT_1}}",
    title: "{{PROJECT_1_TITLE}}",
    description: "{{PROJECT_1_DESCRIPTION}}",
    role: "{{PROJECT_1_ROLE}}",
    year: "{{PROJECT_1_YEAR}}",
    stack: ["Next.js", "PostgreSQL", "PostGIS", "Socket.IO"],
    liveUrl: "{{PROJECT_1_LIVE_URL}}",
    repoUrl: "{{PROJECT_1_REPO_URL}}",
    thumb: DITHER_THUMBS["project-1"],
    ditherMode: "Floyd-Steinberg",
  },
  {
    id: "project-2",
    placeholderKey: "{{PROJECT_2}}",
    title: "{{PROJECT_2_TITLE}}",
    description: "{{PROJECT_2_DESCRIPTION}}",
    role: "{{PROJECT_2_ROLE}}",
    year: "{{PROJECT_2_YEAR}}",
    stack: ["TypeScript", "Next.js", "FlexSearch", "LLM"],
    liveUrl: "{{PROJECT_2_LIVE_URL}}",
    repoUrl: "{{PROJECT_2_REPO_URL}}",
    thumb: DITHER_THUMBS["project-2"],
    ditherMode: "Bayer 4x4",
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
    ditherMode: "Bayer 4x4",
  },
] as const;

