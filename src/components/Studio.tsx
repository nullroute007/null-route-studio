"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import Hero3D from "@/components/Hero3D";
import Shot from "@/components/Shot";
import Contact from "@/components/sections/Contact";
import StudioDashboard from "@/components/dashboard/StudioDashboard";
import HorizontalShowcase from "@/components/showcase/HorizontalShowcase";
import Engineering from "@/components/Engineering";
import { AVAILABILITY, CAPABILITIES } from "@/data/studioData";
import type { Project } from "@/lib/github";
import { SITE } from "@/lib/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Hud() {
  const [time, setTime] = useState("--:--:--");
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const id = setInterval(
      () => setTime(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi" })), 1000);
    return () => clearInterval(id);
  }, []);

  useLenis((l) => {
    if (pct.current) pct.current.textContent = `${((l.progress || 0) * 100).toFixed(1).padStart(4, "0")}%`;
  });

  return (
    <header className="hud">
      <b>{SITE.name}</b>
      <span>{AVAILABILITY}</span>
      <span>PKT {time}</span>
      <span ref={pct}>00.0%</span>
    </header>
  );
}

export default function Studio({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const count = { n: 0 };
      const num = root.current!.querySelector(".loader span")!;
      gsap.timeline()
        .to(count, { n: 100, duration: 1.2, ease: "power2.inOut",
          onUpdate: () => { num.textContent = String(Math.round(count.n)).padStart(3, "0"); } })
        .to(".loader", { clipPath: "inset(50% 0 50% 0)", duration: 0.7, ease: "power4.inOut" })
        .set(".loader", { display: "none" })
        .from(".hero h1 span span", { yPercent: 110, stagger: 0.1, duration: 0.9, ease: "power4.out" }, "-=0.2");

      if (projects.length) {
        gsap.from(".strips a", { yPercent: 30, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: "power4.out",
          scrollTrigger: { trigger: ".strips", start: "top 80%" } });
      }

      const tween = gsap.to(".track2", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
      tween.totalTime(22 * 500);
      ScrollTrigger.create({
        onUpdate: (s) => {
          const v = gsap.utils.clamp(-6, 6, s.getVelocity() / 250);
          gsap.to(tween, { timeScale: v || s.direction, duration: 0.2, overwrite: true,
            onComplete: () => { gsap.to(tween, { timeScale: s.direction, duration: 0.8 }); } });
        },
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <div className="loader" aria-hidden="true"><span>000</span></div>
      <Hud />
      <main>
        <section className="hero">
          <Hero3D />
          <h1>
            {["We engineer", "websites that", "move with intent."].map((l) => (
              <span key={l}><span>{l}</span></span>
            ))}
          </h1>
          <p>{SITE.description}</p>
        </section>

        <section className="block">
          <h2>Projects</h2>
          {projects.length === 0 && (
            <p>Projects load nahi ho sake. <a href="https://github.com/nullroute007">GitHub par dekhein</a></p>
          )}
          <div className="strips">
            {projects.map((p) => (
              <a key={p.url + p.name} href={p.url} target="_blank" rel="noreferrer">
                <Shot p={p} />
                <span><b>{p.name}</b><small>{p.summary}</small></span>
              </a>
            ))}
          </div>
        </section>

        <section className="block">
          <h2>Capabilities</h2>
          {CAPABILITIES.map(([t, d], i) => (
            <div className="card" key={t} style={{ top: 80 + i * 16 }}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="track2">{"Design / Engineering / Motion / ".repeat(8)}</div>
        </div>

        <Engineering count={projects.length} />

        <HorizontalShowcase projects={projects} />
<StudioDashboard projects={projects} />
<Contact />
<footer className="block">
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <p>{SITE.founder} Â· {SITE.name}</p>
        </footer>
      </main>
    </div>
  );
}


