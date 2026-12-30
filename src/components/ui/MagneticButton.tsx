"use client";

import gsap from "gsap";
import type { AnchorHTMLAttributes, PointerEvent } from "react";

export default function MagneticButton(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(e.currentTarget, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3 });
  };
  return <a {...props} className="magnet" onPointerMove={move}
    onPointerLeave={(e) => gsap.to(e.currentTarget, { x: 0, y: 0, ease: "elastic.out(1, 0.4)" })} />;
}