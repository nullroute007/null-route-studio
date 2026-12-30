"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { play } from "@/hooks/useSound";
import type { Project } from "@/lib/github";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const ICONS = [
  ["M4 4L36 4L36 36L4 36Z", "M20 2L38 20L20 38L2 20Z"],
  ["M4 4L36 4L36 16L4 16Z", "M4 24L36 24L36 36L4 36Z"],
  ["M4 36L14 24L26 28L36 4Z", "M4 4L14 16L26 12L36 36Z"],
  ["M8 8L32 8L32 32L8 32Z", "M2 14L38 2L26 38L14 26Z"],
  ["M20 4L36 34L20 26L4 34Z", "M20 36L36 6L20 14L4 6Z"],
];

export default function PartTwo({ projects }: { projects: Project[] }) {
  const [dom, setDom] = useState<{ strips: Element[]; cards: Element[]; steps: Element[]; list: Element | null }>();
  const [slot, setSlot] = useState("");
  const [toast, setToast] = useState("");
  const [ring, setRing] = useState(0);
  const lenis = useLenis((l) => setRing(Math.round((l.progress || 0) * 100)));

  useEffect(() => {
    const all = (s: string) => Array.from(document.querySelectorAll(s));
    setDom({ strips: all(".strips a > span"), cards: all(".card"), steps: all(".step"), list: document.querySelector(".eng ol") });
  }, []);

  useGSAP(() => {
    if (!dom) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    let leaving = false;

    const over = (e: PointerEvent) => {
      const t = e.target as Element;
      const row = t.closest<HTMLAnchorElement>(".dash a");
      if (row) setSlot(`https://opengraph.githubassets.com/1/nullroute007/${row.pathname.split("/").pop()}`); // 27
      const icon = t.closest(".card")?.querySelector(".icon path");
      if (icon && !still) gsap.to(icon, { attr: { d: ICONS[Number(icon.getAttribute("data-i"))][1] }, duration: 0.5 }); // 24
      const word = t.closest(".word");
      if (word?.closest(".marquee")) { // 21
        word.classList.add("lit");
        gsap.getTweensOf(".track2").forEach((tw) => gsap.to(tw, { timeScale: 0.15, overwrite: true }));
      }
    };

    const out = (e: PointerEvent) => {
      const t = e.target as Element;
      const card = t.closest(".card");
      if (card && !card.contains(e.relatedTarget as Node)) {
        const icon = card.querySelector(".icon path");
        if (icon) gsap.to(icon, { attr: { d: ICONS[Number(icon.getAttribute("data-i"))][0] }, duration: 0.5 });
      }
      const word = t.closest(".word.lit");
      if (word) {
        word.classList.remove("lit");
        gsap.getTweensOf(".track2").forEach((tw) => gsap.to(tw, { timeScale: 1, overwrite: true }));
      }
      const strip = t.closest(".strips a");
      if (strip && !strip.contains(e.relatedTarget as Node)) gsap.to(strip, { rotationY: 0 });
    };

    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(".card, .strips a");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`); // 22
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      if (!still && el.matches(".strips a")) // 18
        gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 10, transformPerspective: 900 });
    };

    const click = (e: MouseEvent) => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as Element;

      const mail = t.closest<HTMLAnchorElement>('a[href^="mailto:"]'); // 29
      if (mail) {
        e.preventDefault();
        const address = mail.href.slice(7);
        navigator.clipboard.writeText(address).then(() => {
          setToast(`${address} copied`);
          play("whoosh");
          clearTimeout(timer);
          timer = window.setTimeout(() => setToast(""), 2500);
        }, () => { location.href = mail.href; });
      }

      const toggle = t.closest<HTMLButtonElement>(".plus"); // 23
      if (toggle) {
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        const text = toggle.closest(".card")!.querySelector("p")!;
        gsap.to(text, { height: open ? 0 : "auto", autoAlpha: open ? 0 : 1, duration: still ? 0 : 0.4 });
      }

      const row = t.closest<HTMLAnchorElement>(".dash a"); // 19
      if (row && !still && !leaving) {
        e.preventDefault();
        leaving = true;
        const img = document.body.appendChild(document.createElement("img"));
        img.src = `https://opengraph.githubassets.com/1/nullroute007/${row.pathname.split("/").pop()}`;
        img.className = "expander";
        const r = row.getBoundingClientRect();
        gsap.fromTo(img, { top: r.top, left: r.left, width: r.width, height: r.height },
          { top: 0, left: 0, width: innerWidth, height: innerHeight, duration: 0.6, ease: "power4.inOut",
            onComplete: () => location.assign(row.href) });
      }
    };

    // browser ke "back" par expander hata dein
    const restore = () => { leaving = false; document.querySelector(".expander")?.remove(); };

    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("pointermove", move);
    document.addEventListener("click", click);
    addEventListener("pageshow", restore);

    const split = SplitText.create(".track2", { type: "words", wordsClass: "word" });

    if (!still) {
      gsap.utils.toArray<HTMLElement>(".strips a").forEach((strip) => // 17
        gsap.from(strip.querySelectorAll(".pill"), { y: 16, autoAlpha: 0, stagger: 0.1,
          scrollTrigger: { trigger: strip, start: "top 60%" } }));
      gsap.fromTo(".line i", { scaleY: 0 }, { scaleY: 1, ease: "none", // 25
        scrollTrigger: { trigger: ".eng ol", start: "top 60%", end: "bottom 60%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".odo b").forEach((reel, i) => // 26
        gsap.fromTo(reel, { yPercent: 0 }, { yPercent: -(i + 1) * 20, duration: 1, ease: "power4.inOut",
          scrollTrigger: { trigger: reel.closest(".step"), start: "top 70%", toggleActions: "play none none reverse" } }));
    }
    ScrollTrigger.refresh();

    return () => {
      split.revert();
      clearTimeout(timer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("click", click);
      removeEventListener("pageshow", restore);
    };
  }, { dependencies: [dom] });

  return (
    <>
      {dom?.strips.map((el, i) => createPortal(
        <span className="pills">{projects[i]?.tags.map((t) => <em key={t} className="pill">{t}</em>)}</span>, el))}
      {dom?.cards.map((el, i) => createPortal(
        <>
          <svg className="icon" viewBox="0 0 40 40" aria-hidden="true"><path data-i={i % 5} d={ICONS[i % 5][0]} /></svg>
          <button className="plus" aria-expanded="true" aria-label="Toggle details">+</button>
        </>, el))}
      {dom?.list && createPortal(<li className="line" aria-hidden="true"><i /></li>, dom.list)}
      {dom?.steps.map((el, i) => createPortal(
        <span className="odo" aria-label={`Step ${i + 1}`}>0<b>{[0, 1, 2, 3, 4].map((n) => <span key={n}>{n}</span>)}</b></span>, el))}
      <div className={`slot ${slot ? "open" : ""}`} aria-hidden="true">{slot && <img key={slot} src={slot} alt="" />}</div>
      <div className={`toast ${toast ? "open" : ""}`} role="status">{toast}</div>
      <button className="top" aria-label="Scroll to top" onClick={() => lenis?.scrollTo(0)}
        style={{ background: `conic-gradient(var(--accent) ${ring}%, var(--line) 0)` }}><span>↑</span></button>
    </>
  );
}