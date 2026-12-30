"use client";

import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Project } from "@/lib/github";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Orbit({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const radius = Math.max(340, projects.length * 52);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const scroll = { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1 };
      gsap.fromTo(".ring3d", { rotationY: 0 }, { rotationY: -360, ease: "none", scrollTrigger: scroll });
      gsap.fromTo(".stage", { rotationX: -18, scale: 0.6 }, { rotationX: 6, scale: 1, ease: "none", scrollTrigger: scroll });
      gsap.fromTo(".orbit-word", { xPercent: 20 }, { xPercent: -60, ease: "none", scrollTrigger: scroll });
    });
  }, { scope: root, dependencies: [projects.length], revertOnUpdate: true });

  return (
    <section ref={root} className="orbit" aria-label="Project showcase">
      <div className="orbit-view">
        <div className="orbit-word" aria-hidden="true">Selected work in motion</div>
        <div className="stage">
          <div className="ring3d">
            {projects.map((p, i) => (
              <a key={p.fallback} href={p.url} target="_blank" rel="noreferrer"
                style={{ "--a": `${(360 / projects.length) * i}deg`, "--r": `${radius}px` } as CSSProperties}>
                <img src={p.fallback} alt={p.name} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}