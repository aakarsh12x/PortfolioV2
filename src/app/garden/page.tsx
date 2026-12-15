import type { Metadata, Viewport } from "next";
import { Playground } from "@/components/Playground";

export const metadata: Metadata = {
  title: "ASCII garden — Aakarsh Singh",
  description: "An interactive garden of wildflowers and fireflies drawn with text.",
};

export const viewport: Viewport = {
  themeColor: "#080f29",
  colorScheme: "dark",
};

export default function GardenPage() {
  return <Playground />;
}
