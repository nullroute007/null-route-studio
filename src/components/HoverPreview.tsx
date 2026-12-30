"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { WORK } from "@/data/studioData";

export default function HoverPreview() {
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = img.current!;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });

    const move = (e: PointerEvent) => {
      const button = (e.target as Element).closest(".index button");
      const work = WORK.find((w) => w.name === button?.textContent);
      x(Math.min(e.clientX + 30, innerWidth - 340));
      y(e.clientY - 90);
      if (work) {
        const src = `https://opengraph.githubassets.com/1/nullroute007/${work.repo}`;
        if (el.getAttribute("src") !== src) el.src = src;
      }
      gsap.to(el, { autoAlpha: work ? 1 : 0, scale: work ? 1 : 0.9, duration: 0.25, overwrite: "auto" });
    };

    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);

  return <img ref={img} className="preview" alt="" />;
}