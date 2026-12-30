import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProjects } from "@/lib/github";
import { buildAlternates } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
const slugOf = (fallback: string) => fallback.split("/").pop()!;

export async function generateStaticParams() {
  const list = (await getProjects()).map((p) => ({ slug: slugOf(p.fallback) }));
  return list.length ? list : [{ slug: "kibi" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => slugOf(x.fallback) === slug);
  return {
    title: p?.name ?? slug,
    description: p?.summary || `${slug} by NULL ROUTE STUDIO`,
    alternates: buildAlternates(`/work/${slug}`),
  };
}

async function Detail({ params }: Props) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => slugOf(x.fallback) === slug);
  if (!p) notFound();

  return (
    <article className="case">
      <a href="/">Back to home</a>
      <h1>{p.name}</h1>
      <p>{p.summary}</p>
      <img src={p.fallback} alt={`${p.name} preview`} />
      <a href={p.url} target="_blank" rel="noreferrer">Open project</a>
      <a href={`https://github.com/nullroute007/${slug}`} target="_blank" rel="noreferrer">View source</a>
    </article>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<p className="case">Loading…</p>}>
      <Detail params={params} />
    </Suspense>
  );
}