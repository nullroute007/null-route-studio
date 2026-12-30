"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/lib/github";

export default function Shot({ p }: { p: Project }) {
  const [src, setSrc] = useState(p.fallback);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let tries = 0;
    const repo = p.fallback.split("/").pop();

    const load = (url: string, ok: (img: HTMLImageElement) => void, fail?: () => void) => {
      const img = new Image();
      img.onload = () => { if (!stopped) ok(img); };
      img.onerror = () => { if (!stopped) fail?.(); };
      img.src = url;
    };

    const poll = () => {
      const url = `${p.image}&try=${tries}`;
      load(url, (img) => {
        if (img.naturalWidth > 400) setSrc(url);
        else if (++tries < 10) timer = setTimeout(poll, 6000);
      });
    };

    // tarteeb: public/shots, phir repo ka screenshot.jpg, phir live site
    const local = `/shots/${repo}.jpg`;
    const inRepo = `https://raw.githubusercontent.com/nullroute007/${repo}/HEAD/screenshot.jpg`;

    load(local, () => setSrc(local), () =>
      load(inRepo, () => setSrc(inRepo), () => {
        if (p.image !== p.fallback) poll();
      }));

    return () => { stopped = true; clearTimeout(timer); };
  }, [p]);

  return (
    <img src={src} alt={`${p.name} preview`} loading="lazy"
      className={src === p.fallback ? "card-img" : undefined} />
  );
}