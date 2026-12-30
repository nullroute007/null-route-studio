"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function NotFound() {
  const root = useRef<HTMLElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const stage = el.querySelector<HTMLElement>(".nf-stage")!;
      const btn = el.querySelector<HTMLElement>(".btn")!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const spring = { duration: 0.9, ease: "elastic.out(1, 0.45)" };
        const move = (node: HTMLElement) => ({
          node,
          x: gsap.quickTo(node, "x", spring),
          y: gsap.quickTo(node, "y", spring),
          r: gsap.quickTo(node, "rotation", spring),
        });
        const glyphs = gsap.utils.toArray<HTMLElement>(".nf-code span", el).map(move);
        const magnet = move(btn);

        const onMove = (e: PointerEvent) => {
          if (readout.current) {
            readout.current.textContent =
              `X ${String(Math.round(e.clientX)).padStart(4, "0")} / Y ${String(Math.round(e.clientY)).padStart(4, "0")}`;
          }
          for (const g of glyphs) {
            const box = g.node.getBoundingClientRect();
            const cx = box.left + box.width / 2 - Number(gsap.getProperty(g.node, "x"));
            const cy = box.top + box.height / 2 - Number(gsap.getProperty(g.node, "y"));
            const dx = cx - e.clientX;
            const dy = cy - e.clientY;
            const force = Math.max(0, 1 - Math.hypot(dx, dy) / 320);
            g.x(dx * force * 0.6);
            g.y(dy * force * 0.6);
            g.r((dx > 0 ? 1 : -1) * force * 14);
          }
          const b = btn.getBoundingClientRect();
          const bx = e.clientX - (b.left + b.width / 2 - Number(gsap.getProperty(btn, "x")));
          const by = e.clientY - (b.top + b.height / 2 - Number(gsap.getProperty(btn, "y")));
          const near = Math.hypot(bx, by) < 160;
          magnet.x(near ? bx * 0.35 : 0);
          magnet.y(near ? by * 0.35 : 0);
        };

        const reset = () => [...glyphs, magnet].forEach((g) => { g.x(0); g.y(0); g.r(0); });

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", reset);
        gsap.from(stage, { y: 28, autoAlpha: 0, duration: 1, ease: "power4.out" });

        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", reset);
        };
      });
    },
    { scope: root },
  );

  return (
    <main ref={root} className="nf">
      <div className="nf-bar">
        <span>NULL ROUTE STUDIO</span>
        <span>STATUS 404 / ROUTE NOT FOUND</span>
        <span ref={readout}>X 0000 / Y 0000</span>
      </div>
      <div className="nf-stage">
        <h1 className="nf-code" aria-label="404">
          {["4", "0", "4"].map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}
        </h1>
        <p className="nf-copy">This address leads nowhere. Head back to base.</p>
      </div>
      <Link href="/" className="btn">
        <i aria-hidden="true" />
        <b>RETURN TO BASE →</b>
      </Link>
    </main>
  );
}