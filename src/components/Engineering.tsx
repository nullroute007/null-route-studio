"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

const STEPS = [
  ["Design", "Layout, type and motion are sketched first.", "#d94e1f"],
  ["Build", "Small components, typed data, clean structure.", "#e0a11b"],
  ["Test", "Real devices, keyboard use and reduced motion.", "#d9c3a0"],
  ["Ship", "Deploy, measure, then improve.", "#f4f3ef"],
];

const WIRES = [
  "M80 80 H260 V200 H420",
  "M80 320 H260 V200",
  "M420 200 H580 V80 H720",
  "M420 200 H580 V320 H720",
];

const NODES = [[80, 80], [80, 320], [420, 200], [720, 80], [720, 320]];

export default function Engineering({ count }: { count: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".wire", { drawSVG: "0%", duration: 1.6, stagger: 0.2, ease: "power2.inOut",
        scrollTrigger: { trigger: ".board", start: "top 75%" } });
      gsap.from(".node", { scale: 0, transformOrigin: "center", stagger: 0.12, ease: "back.out(2)",
        scrollTrigger: { trigger: ".board", start: "top 75%" } });

      gsap.utils.toArray<SVGElement>(".pulse").forEach((dot, i) => {
        const path = root.current!.querySelectorAll<SVGPathElement>(".wire")[i];
        gsap.to(dot, { duration: 2.4, delay: i * 0.5, repeat: -1, ease: "none",
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5] } });
      });

      gsap.utils.toArray<SVGElement>(".gear").forEach((gear, i) => {
        gsap.to(gear, { rotation: i % 2 ? -540 : 540, svgOrigin: gear.dataset.origin!, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
      });

      const total = { n: 0 };
      const out = root.current!.querySelector(".count")!;
      gsap.to(total, { n: count, duration: 1.8, ease: "power2.out",
        onUpdate: () => { out.textContent = String(Math.round(total.n)); },
        scrollTrigger: { trigger: out, start: "top 85%" } });

      gsap.utils.toArray<HTMLElement>(".step").forEach((step, i) => {
        gsap.from(step, { xPercent: i % 2 ? 40 : -40, autoAlpha: 0, ease: "none",
          scrollTrigger: { trigger: step, start: "top 95%", end: "top 60%", scrub: 1 } });
        gsap.from(step.querySelector("i"), { scaleX: 0, transformOrigin: "left", duration: 1.2,
          scrollTrigger: { trigger: step, start: "top 70%" } });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="eng">
      <h2>How it is engineered</h2>
      <svg className="board" viewBox="0 0 800 400" aria-hidden="true">
        {WIRES.map((d) => <path key={d} className="wire" d={d} />)}
        {[[260, 80], [580, 200]].map(([x, y]) => (
          <circle key={x} className="gear" data-origin={`${x} ${y}`} cx={x} cy={y} r="34" />
        ))}
        {NODES.map(([x, y]) => (
          <rect key={`${x}-${y}`} className="node" x={x - 22} y={y - 22} width="44" height="44" />
        ))}
        {WIRES.map((d) => <circle key={d} className="pulse" r="7" />)}
      </svg>
      <p className="total"><span className="count">{count}</span> public projects on GitHub</p>
      <ol>
        {STEPS.map(([title, text, color]) => (
          <li key={title} className="step" style={{ background: color }}>
            <h3>{title}</h3>
            <p>{text}</p>
            <i />
          </li>
        ))}
      </ol>
    </section>
  );
}