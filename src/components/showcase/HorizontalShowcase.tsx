"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Project } from "@/lib/github";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HorizontalShowcase({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".ticker-row", { x: 0 }, { x: () => -Math.max(0, root.current!.querySelector(".ticker-row")!.scrollWidth - innerWidth),
        ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1, invalidateOnRefresh: true } });
    });
  }, { scope: root });

  return (
    <div ref={root} className="ticker" aria-hidden="true">
      <div className="ticker-row">{projects.map((p) => <span key={p.fallback}>{p.name}</span>)}</div>
    </div>
  );
}