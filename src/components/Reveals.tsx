"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function Reveals() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // scroll ke saath page ka rang
      const shade = (trigger: Element, color: string) =>
        ScrollTrigger.create({
          trigger, start: "top 55%", end: "bottom 55%",
          onToggle: (s) => s.isActive &&
            gsap.to("html", { "--ink": color, duration: 0.8, overwrite: "auto" }),
        });
      const [projects] = gsap.utils.toArray<Element>(".block");
      shade(document.querySelector(".hero")!, "#0a0a0a");
      if (projects) shade(projects, "#1d110b");
      shade(document.querySelector("footer")!, "#3a160b");

      gsap.to(".hero h1", { yPercent: -25, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero h1 > span:last-of-type", { color: "#e0a11b", duration: 2.5, repeat: -1, yoyo: true });
      gsap.to(".marquee", { backgroundColor: "#e0a11b", duration: 3, repeat: -1, yoyo: true });

      if (document.querySelector(".strips img")) {
        gsap.from(".strips img", { clipPath: "inset(100% 0 0 0)", duration: 1.2, stagger: 0.1,
          ease: "power4.inOut", scrollTrigger: { trigger: ".strips", start: "top 75%" } });
      }

      gsap.utils.toArray<HTMLElement>(".card, footer").forEach((box) => {
        const split = SplitText.create(box.querySelectorAll("h3, p, a"), { type: "words" });
        gsap.from(split.words, { y: 30, autoAlpha: 0, stagger: 0.03, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: box, start: "top 85%" } });
      });
    });
  });

  return null;
}