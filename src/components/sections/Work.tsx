import Shot from "@/components/Shot";
import type { Project } from "@/lib/github";

export default function Work({ projects }: { projects: Project[] }) {
  return (
    <div className="work">
      {projects.map((p) => (
        <a key={p.fallback} href={p.url} target="_blank" rel="noreferrer">
          <div><Shot p={p} /></div>
          <h3>{p.name}</h3>
          <p>{p.summary}</p>
        </a>
      ))}
    </div>
  );
}