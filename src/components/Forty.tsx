"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import { motion, useScroll, useSpring } from "motion/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

export default function Forty() {
  const { scrollYProgress } = useScroll();
  const length = useSpring(scrollYProgress, { stiffness: 90, damping: 20 });

  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const all = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s);
      const scrub = (trigger: string, start = "top bottom", end = "bottom top") =>
        ({ trigger, start, end, scrub: 1 });
      const loop = { repeat: -1, yoyo: true, ease: "sine.inOut" };

      // Load
      gsap.from(".hud", { y: -60, delay: 2, duration: 0.8 }); // 1
      gsap.from(".hud > *", { autoAlpha: 0, stagger: 0.12, delay: 2.4 }); // 2
      gsap.to(".hud b", { delay: 2.5, duration: 1.6, scrambleText: { text: "{original}", chars: "01/<>_" } }); // 3
      const words = SplitText.create(".hero p", { type: "words" });
      gsap.from(words.words, { y: 24, autoAlpha: 0, stagger: 0.04, delay: 2.5 }); // 4
      gsap.from(".hero3d", { scale: 0.5, autoAlpha: 0, delay: 1.9, duration: 1.8, ease: "expo.out" }); // 5
      gsap.from(".sound", { scale: 0, rotation: -180, delay: 3, ease: "back.out(2)" }); // 6

      // Lagatar
      gsap.to(".cue i", { y: 22, duration: 0.8, ...loop }); // 7
      gsap.to(".hero", { backgroundPosition: "64px 64px", duration: 6, repeat: -1, ease: "none" }); // 8
      gsap.to(".node", { rotation: 90, svgOrigin: undefined, transformOrigin: "center", duration: 2, stagger: 0.3, repeat: -1, repeatDelay: 1 }); // 9
      gsap.to(".board", { y: 14, duration: 3, ...loop }); // 10
      gsap.to(".count", { color: "#f4f3ef", duration: 1.5, ...loop }); // 11
      gsap.to(".wire", { stroke: "#e0a11b", duration: 1.2, stagger: { each: 0.3, repeat: -1, yoyo: true } }); // 12

      // Scroll
      gsap.to(".hero p", { autoAlpha: 0, ease: "none", scrollTrigger: scrub(".hero", "20% top", "70% top") }); // 13
      gsap.to(".hero3d", { yPercent: 30, ease: "none", scrollTrigger: scrub(".hero", "top top") }); // 14
      const skew = gsap.quickTo(".strips", "skewY", { duration: 0.4 });
      const lean = gsap.quickTo(".marquee", "rotation", { duration: 0.6 });
      ScrollTrigger.create({ onUpdate: (s) => {
        const v = gsap.utils.clamp(-3, 3, s.getVelocity() / 600);
        skew(v); // 15
        lean(v / 2); // 16
        gsap.to(".hud", { yPercent: s.direction === 1 && s.scroll() > 300 ? -100 : 0, overwrite: "auto" }); // 17
        gsap.delayedCall(0.2, () => { skew(0); lean(0); });
      } });
      gsap.fromTo(".strips img", { scale: 1.3 }, { scale: 1, scrollTrigger: scrub(".strips") }); // 18
      gsap.from(".strips b", { y: 60, autoAlpha: 0, stagger: 0.1, scrollTrigger: { trigger: ".strips", start: "top 60%" } }); // 19
      all(".card").forEach((c, i) => gsap.from(c, { rotation: i % 2 ? 4 : -4,
        scrollTrigger: { trigger: c, start: "top bottom", end: "top 50%", scrub: 1 } })); // 20
      gsap.from(".eng", { clipPath: "inset(0% 12% 0% 12%)", scrollTrigger: scrub(".eng", "top bottom", "top 20%") }); // 21
      gsap.to(".eng", { backgroundPosition: "0px 240px", scrollTrigger: scrub(".eng") }); // 22
      gsap.from(".board", { rotationX: 55, transformPerspective: 900, scrollTrigger: scrub(".board", "top bottom", "center center") }); // 23
      const title = SplitText.create(".eng h2", { type: "words,chars" });
      gsap.from(title.chars, { rotationX: -100, y: 40, autoAlpha: 0, stagger: 0.03,
        scrollTrigger: { trigger: ".eng h2", start: "top 85%" } }); // 24
      all(".step").forEach((step) => {
        const trigger = { trigger: step, start: "top 80%" };
        gsap.from(step.querySelector("h3"), { letterSpacing: "0.3em", duration: 1.2, scrollTrigger: trigger }); // 25
        gsap.from(step.querySelector("p"), { clipPath: "inset(0 100% 0 0)", duration: 1.4, scrollTrigger: trigger }); // 26
      });
      gsap.from("footer", { yPercent: 30, scrollTrigger: scrub("footer", "top bottom", "top 60%") }); // 27
      gsap.fromTo(".wordmark", { xPercent: 10 }, { xPercent: -40, scrollTrigger: scrub(".wordmark") }); // 28
      gsap.to(".progress", { backgroundColor: "#e0a11b", scrollTrigger: { start: 0, end: "max", scrub: true } }); // 29
      gsap.to(".spy i", { top: "100%", ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } }); // 30
      gsap.to(".cue", { autoAlpha: 0, scrollTrigger: { start: 100, toggleActions: "play none none reverse" } }); // 31

      // Mouse
      const move = contextSafe!((e: PointerEvent) => {
        const x = e.clientX / innerWidth - 0.5;
        gsap.to(".hero h1", { skewX: x * -6, duration: 0.6 }); // 32
        const t = e.target as Element;
        const strip = t.closest<HTMLElement>(".strips a");
        if (strip) {
          const r = strip.getBoundingClientRect();
          gsap.to(strip, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 12, transformPerspective: 800 }); // 33
        }
        gsap.to(".card h3", { x: x * 30, duration: 0.8 }); // 34
      });
      const over = contextSafe!((e: PointerEvent) => {
        const t = e.target as Element;
        const inside = (el: Element) => el.contains(e.relatedTarget as Node);
        const strip = t.closest(".strips a");
        if (strip && !inside(strip)) gsap.to(strip.querySelector("b"), { duration: 0.8, scrambleText: "{original}" }); // 35
        const step = t.closest(".step");
        if (step && !inside(step)) gsap.fromTo(step, { scale: 0.97 }, { scale: 1, ease: "elastic.out(1, 0.4)" }); // 36
        gsap.to(".ring", { borderRadius: t.closest("a, button") ? "20%" : "50%", overwrite: "auto" }); // 37
      });
      const out = contextSafe!((e: PointerEvent) => {
        const strip = (e.target as Element).closest(".strips a");
        if (strip) gsap.to(strip, { rotationY: 0 });
      });
      const pop = (e: PointerEvent, size: number, spin: number) => {
        const el = document.body.appendChild(document.createElement("i"));
        el.className = "spark";
        gsap.fromTo(el, { x: e.clientX, y: e.clientY, scale: size },
          { scale: 0, rotation: spin, autoAlpha: 0, duration: 0.7, onComplete: () => el.remove() });
      };
      let last = 0;
      const trail = (e: PointerEvent) => {
        if (e.timeStamp - last > 60) { last = e.timeStamp; pop(e, 0.6, 90); } // 38
      };
      const click = (e: PointerEvent) => pop(e, 6, 180); // 39

      const events = [["pointermove", move], ["pointermove", trail], ["pointerover", over],
        ["pointerout", out], ["pointerdown", click]] as const;
      events.forEach(([n, f]) => addEventListener(n, f));
      return () => events.forEach(([n, f]) => removeEventListener(n, f));
    });
  });

  return (
    <>
      <div className="wordmark" aria-hidden="true">NULL ROUTE</div>
      <div className="cue" aria-hidden="true">Scroll <i /></div>
      <div className="spy" aria-hidden="true"><i /></div>
      {/* 40: Motion spring ring */}
      <motion.button className="top" aria-label="Back to top" whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
        onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>
        <svg viewBox="0 0 40 40">
          <motion.circle cx="20" cy="20" r="17" style={{ pathLength: length }} />
        </svg>
        ↑
      </motion.button>
    </>
  );
}