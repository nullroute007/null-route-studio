"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function Effects() {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const soundOn = useRef(false);
  const [sound, setSound] = useState(false);

  const beep = (freq: number, length: number, volume: number) => {
    const ctx = audio.current;
    if (!ctx || !soundOn.current) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + length);
  };

  const toggle = () => {
    audio.current ??= new AudioContext();
    audio.current.resume();
    soundOn.current = !soundOn.current;
    setSound(soundOn.current);
    beep(660, 0.15, 0.08);
  };

  useGSAP((_, contextSafe) => {
    const target = (e: Event) => (e.target as Element).closest<HTMLElement>("button, a");
    let last: HTMLElement | null = null;
    const hoverSound = (e: Event) => {
      const el = target(e);
      if (el && el !== last) beep(1200, 0.05, 0.03);
      last = el;
    };
    const clickSound = (e: Event) => { if (target(e)) beep(220, 0.12, 0.1); };
    document.addEventListener("pointerover", hoverSound);
    document.addEventListener("click", clickSound);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".progress", { scaleX: 1, ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true } });

      gsap.utils.toArray<HTMLElement>(".block > h2").forEach((h) => {
        const split = SplitText.create(h, { type: "chars", mask: "chars" });
        gsap.from(split.chars, { yPercent: 110, stagger: 0.03, duration: 0.8, ease: "power4.out",
          scrollTrigger: { trigger: h, start: "top 85%" } });
      });

      const cards = gsap.utils.toArray<HTMLElement>(".card");
      cards.slice(0, -1).forEach((card, i) => {
        gsap.to(card, { scale: 0.9 + i * 0.02, transformOrigin: "top center", ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 120px", scrub: true } });
      });

      ScrollTrigger.refresh();
    });

    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const dot = root.current!.querySelector<HTMLElement>(".dot")!;
      const ring = root.current!.querySelector<HTMLElement>(".ring")!;
      const to = (el: Element, prop: string, duration: number) =>
        gsap.quickTo(el, prop, { duration, ease: "power3" });
      const dx = to(dot, "x", 0.08), dy = to(dot, "y", 0.08);
      const rx = to(ring, "x", 0.4), ry = to(ring, "y", 0.4);
      let magnet: HTMLElement | null = null;

      const move = contextSafe!((e: PointerEvent) => {
        dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
        const el = target(e);
        ring.textContent = el ? (el.closest(".rail, .index") ? "VIEW" : "GO") : "";
        gsap.to(ring, { scale: el ? 1.8 : 1, duration: 0.25, overwrite: "auto" });

        if (magnet && magnet !== el) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
        magnet = el?.matches(".rail button, .tabs button, .sound") ? el : null;
        if (magnet) {
          const b = magnet.getBoundingClientRect();
          gsap.to(magnet, { x: (e.clientX - b.left - b.width / 2) * 0.25,
            y: (e.clientY - b.top - b.height / 2) * 0.25, duration: 0.3 });
        }
      });

      gsap.set([dot, ring], { autoAlpha: 1 });
      addEventListener("pointermove", move);
      return () => removeEventListener("pointermove", move);
    });

    return () => {
      document.removeEventListener("pointerover", hoverSound);
      document.removeEventListener("click", clickSound);
    };
  }, { scope: root });

  return (
    <div ref={root}>
      <div className="progress" />
      <div className="dot" aria-hidden="true" />
      <div className="ring" aria-hidden="true" />
      <button className="sound" onClick={toggle} aria-pressed={sound}>
        Sound {sound ? "on" : "off"}
      </button>
    </div>
  );
}
