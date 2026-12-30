import type { Project } from "@/lib/github";

export default function StudioDashboard({ projects }: { projects: Project[] }) {
  return (
    <section className="dash">
      <h2>Case studies</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.fallback}><a href={`/work/${p.fallback.split("/").pop()}`}>{p.name}</a></li>
        ))}
      </ul>
    </section>
  );
}