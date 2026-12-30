import type { MetadataRoute } from "next";
import { ROUTES, absolute, buildAlternates } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({
    url: absolute(path),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
    alternates: { languages: buildAlternates(path).languages },
  }));
}