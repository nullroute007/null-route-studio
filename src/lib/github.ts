import { cacheLife } from "next/cache";

export type Project = { name: string; summary: string; url: string; image: string; fallback: string; tags: string[] };

type Repo = {
  name: string; description: string | null; homepage: string | null; html_url: string;
  fork: boolean; has_pages: boolean; language: string | null; topics?: string[];
};

const USER = "nullroute007";

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 86400 });

  const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) return [];
  const repos: Repo[] = await res.json();

  return repos
    .filter((r) => !r.fork && r.name.toLowerCase() !== USER)
    .map((r) => {
      const social = `https://opengraph.githubassets.com/1/${USER}/${r.name}`;
      const live = r.homepage?.startsWith("http") ? r.homepage
        : r.has_pages ? `https://${USER}.github.io/${r.name}/` : "";
      return {
        name: r.name.replace(/[-_]/g, " "),
        summary: r.description ?? "",
        url: live || r.html_url,
        image: live ? `https://s.wordpress.com/mshots/v1/${encodeURIComponent(live)}?w=800&h=1400` : social,
        fallback: social,
        tags: [...new Set([r.language, ...(r.topics ?? [])].filter((t): t is string => !!t))].slice(0, 4),
      };
    });
}