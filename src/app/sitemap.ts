import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/github";
import { absolute } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = ["/", ...projects.map((p) => `/work/${p.fallback.split("/").pop()}`)];
  return paths.map((path) => ({ url: absolute(path), priority: path === "/" ? 1 : 0.7 }));
}