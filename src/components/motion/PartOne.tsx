"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import DotMatrix from "@/components/motion/DotMatrix";
import { play, useSound } from "@/hooks/useSound";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

export default function PartOne() {
  const [hero, setHero] = useState<Element | null>(null);
  const [sound, toggle] = useSound();
  useEffect(() => setHero(document.querySelector(".hero")), []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const target = (e: Event) => (e.target as Element).closest<HTMLElement>("a, button");
    let last: Element | null = null;
    const hover = (e: PointerEvent) => {
      const el = target(e);
      if (el && el !== last) {
        play(el.closest(".strips") ? "whoosh" : "tick"); // 6
        if (el.closest(".dash") || el.closest(".contact"))
          gsap.to(el, { duration: 0.6, scrambleText: { text: el.textContent ?? "", chars: "0123456789ABCDEF" } }); // 8
      }
      last = el;
    };
    const press = (e: Event) => { if (target(e)) play("click"); };
    document.addEventListener("pointerover", hover);
    document.addEventListener("click", press);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 7: line reveal ko skew settle
      gsap.from(".hero h1 span span", { skewY: 7, delay: 1.9, duration: 1.2, stagger: 0.1, ease: "power4.out" });
      // 10: blur exit
      gsap.to(".hero h1", { scale: 0.85, filter: "blur(10px)", transformOrigin: "left center", ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      // 3: velocity skew
      const skew = gsap.quickTo(".strips", "skewY", { duration: 0.4, ease: "power3" });
      const settle = gsap.delayedCall(0.15, () => skew(0)).pause();
      ScrollTrigger.create({ onUpdate: (s) => {
        skew(gsap.utils.clamp(-4, 4, s.getVelocity() / 500));
        settle.restart(true);
      } });
      // 15: depth layers
      gsap.fromTo(".strips a", { rotationX: 35, z: -300, transformPerspective: 900 },
        { rotationX: 0, z: 0, stagger: 0.05, ease: "none",
          scrollTrigger: { trigger: ".strips", start: "top bottom", end: "top 30%", scrub: 1 } });
    });

    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const one = (s: string) => document.querySelector<HTMLElement>(s)!;
      const dot = one(".dot"), ring = one(".ring"), preview = one(".preview") as HTMLImageElement;
      const follow = (el: Element, duration: number) => ({
        x: gsap.quickTo(el, "x", { duration, ease: "power3" }),
        y: gsap.quickTo(el, "y", { duration, ease: "power3" }),
      });
      const d = follow(dot, 0.08), r = follow(ring, 0.35), p = follow(preview, 0.5);
      const tilt = gsap.quickTo(preview, "rotation", { duration: 0.5 });
      gsap.set([dot, ring], { autoAlpha: 1 });

      // 11: weight wave
      const headings = gsap.utils.toArray<HTMLElement>(".dash h2, .contact h2").map((h) => ({
        h, chars: SplitText.create(h, { type: "words,chars" }).chars as HTMLElement[],
      }));

      const move = (e: PointerEvent) => {
        const { clientX: x, clientY: y } = e;
        d.x(x); d.y(y); r.x(x); r.y(y);
        const el = target(e);
        // 5: context label
        const label = !el ? "" : el.closest(".strips, .dash") ? "VIEW" : el.matches(".sound") ? "PLAY" : "OPEN";
        ring.textContent = label;
        gsap.to(ring, { scale: label ? 1.8 : 1, duration: 0.25, overwrite: "auto" });

        headings.forEach(({ h, chars }) => {
          if (!h.contains(e.target as Node)) return;
          chars.forEach((c) => {
            const box = c.getBoundingClientRect();
            const near = gsap.utils.clamp(0, 1, 1 - Math.abs(x - box.left - box.width / 2) / 180);
            gsap.to(c, { fontWeight: 300 + near * 600, duration: 0.3, overwrite: "auto" });
          });
        });

        // 13: floating preview
        const row = (e.target as Element).closest<HTMLAnchorElement>(".dash a");
        if (row) {
          const repo = row.getAttribute("href")!.split("/").pop();
          const src = `https://opengraph.githubassets.com/1/nullroute007/${repo}`;
          if (preview.getAttribute("src") !== src) preview.src = src;
        }
        p.x(Math.min(x + 30, innerWidth - 340)); p.y(y - 90);
        tilt(gsap.utils.clamp(-10, 10, e.movementX * 0.6));
        gsap.to(preview, { autoAlpha: row ? 1 : 0, duration: 0.2, overwrite: "auto" });
      };

      // 14: liquid + RGB shift
      const map = one("#liquid feDisplacementMap");
      const offsets = gsap.utils.toArray<Element>("#liquid feOffset");
      const enter = (e: PointerEvent) => {
        const strip = (e.target as Element).closest(".strips a");
        if (!strip || strip.contains(e.relatedTarget as Node)) return;
        const img = strip.querySelector("img")!;
        img.style.filter = "url(#liquid)";
        gsap.fromTo(map, { attr: { scale: 60 } }, { attr: { scale: 0 }, duration: 0.8, overwrite: true,
          onComplete: () => { img.style.filter = ""; } });
        offsets.forEach((o, i) => gsap.fromTo(o, { attr: { dx: i ? -14 : 14 } }, { attr: { dx: 0 }, duration: 0.8 }));
      };

      addEventListener("pointermove", move);
      addEventListener("pointerover", enter);
      return () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerover", enter);
      };
    });

    return () => {
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("click", press);
    };
  });

  return (
    <>
      {hero && createPortal(<DotMatrix />, hero)}
      <svg width="0" height="0" aria-hidden="true">
        <filter id="liquid" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.08" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" result="bent" />
          <feColorMatrix in="bent" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
          <feOffset dx="0" result="red" />
          <feColorMatrix in="bent" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
          <feOffset dx="0" result="rest" />
          <feBlend in="red" in2="rest" mode="screen" />
        </filter>
      </svg>
      <div className="dot" aria-hidden="true" />
      <div className="ring" aria-hidden="true" />
      <img className="preview" alt="" />
      <button className="sound" onClick={toggle} aria-pressed={sound}>Sound {sound ? "on" : "off"}</button>
    </>
  );
}