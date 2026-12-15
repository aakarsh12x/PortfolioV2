import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/garden"].map(path => ({
    url: new URL(path, "https://www.aakarshsingh.in").href,
    changeFrequency: "monthly",
  }));
}
