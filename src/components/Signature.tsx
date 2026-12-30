"use client";

import { useEffect, useRef } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const COLORS = ["#d94e1f", "#e0a11b", "#f4f3ef"];

export default function Signature() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let points: { tx: number; ty: number; sx: number; sy: number; delay: number; color: string }[] = [];
    let frame = 0;
    let visible = false;

    const build = () => {
      const w = (c.width = c.clientWidth);
      const h = (c.height = c.clientHeight);
      const lines = w < 700 ? ["NULL", "ROUTE"] : ["NULL ROUTE"];
      const size = w / (w < 700 ? 3.8 : 7);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `900 ${size}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      lines.forEach((t, i) => ctx.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size));
      const data = ctx.getImageData(0, 0, w, h).data;
      const gap = w < 700 ? 5 : 7;
      points = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap)
          if (data[(y * w + x) * 4 + 3] > 128)
            points.push({ tx: x, ty: y, sx: Math.random() * w, sy: Math.random() * h,
              delay: Math.random() * 0.8, color: COLORS[Math.floor((x / w) * 3)] });
      ctx.clearRect(0, 0, w, h);
    };

    const draw = () => {
      const r = wrap.current!.getBoundingClientRect();
      const progress = still ? 1 : clamp(-r.top / (r.height - innerHeight));
      ctx.fillStyle = "rgba(10,10,10,0.35)"; // halki trail
      ctx.fillRect(0, 0, c.width, c.height);
      for (const p of points) {
        const k = still ? 1 : clamp((progress * 1.6 - p.delay) / 0.7);
        // pehle seedha horizontal, phir vertical: circuit routing
        let x = p.sx + (p.tx - p.sx) * clamp(k * 2);
        let y = p.sy + (p.ty - p.sy) * clamp(k * 2 - 1);
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 100) { x += (dx / (d || 1)) * (100 - d); y += (dy / (d || 1)) * (100 - d); }
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, 3, 3);
      }
      if (visible && !still) frame = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    build();
    const size = new ResizeObserver(() => { build(); if (still) draw(); });
    size.observe(c);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) draw();
    });
    view.observe(wrap.current!);
    addEventListener("pointermove", move);

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section ref={wrap} className="signature" aria-label="NULL ROUTE">
      <canvas ref={canvas} />
    </section>
  );
}