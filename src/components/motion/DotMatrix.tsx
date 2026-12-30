"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertex = `
uniform vec2 uMouse; uniform float uAspect; uniform float uTime;
void main() {
  vec2 p = position.xy;
  vec2 d = (p - uMouse) * vec2(uAspect, 1.0);
  float l = length(d);
  float force = smoothstep(0.45, 0.0, l);
  p += normalize(d + 0.0001) * force * (0.08 + 0.02 * sin(l * 40.0 - uTime * 5.0));
  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = 1.5 + force * 4.0;
}`;

export default function DotMatrix() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    el.appendChild(renderer.domElement);

    const points: number[] = [];
    for (let x = -1; x <= 1; x += 0.04) for (let y = -1; y <= 1; y += 0.06) points.push(x, y, 0);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    const uniforms = { uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uTime: { value: 0 } };
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex,
      fragmentShader: "void main(){ gl_FragColor = vec4(0.85, 0.31, 0.12, 0.8); }", transparent: true });
    const scene = new THREE.Scene().add(new THREE.Points(geometry, material));
    const camera = new THREE.Camera();

    const size = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      uniforms.uAspect.value = el.clientWidth / el.clientHeight;
    });
    size.observe(el);

    const [vx, hy] = Array.from(el.querySelectorAll<HTMLElement>("i"));
    const readout = el.querySelector("small")!;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      uniforms.uMouse.value.set((x / r.width) * 2 - 1, 1 - (y / r.height) * 2);
      vx.style.transform = `translateX(${x}px)`;
      hy.style.transform = `translateY(${y}px)`;
      readout.textContent = `X ${Math.round(x)}  Y ${Math.round(y)}`;
    };
    addEventListener("pointermove", move);

    const view = new IntersectionObserver(([entry]) =>
      renderer.setAnimationLoop(entry.isIntersecting
        ? (ms) => { uniforms.uTime.value = ms / 1000; renderer.render(scene, camera); }
        : null));
    view.observe(el);

    return () => {
      removeEventListener("pointermove", move);
      size.disconnect();
      view.disconnect();
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={host} className="dots" aria-hidden="true">
      <i className="cross-v" /><i className="cross-h" /><small />
    </div>
  );
}