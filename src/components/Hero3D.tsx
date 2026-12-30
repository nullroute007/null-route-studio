"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

const COLORS = [0xd94e1f, 0xe0a11b, 0xf4f3ef];

export default function Hero3D() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
    camera.position.z = 10;
    const group = new THREE.Group();
    scene.add(group, new THREE.HemisphereLight(0xf4f3ef, 0x2a120a, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.6);
    sun.position.set(4, 5, 6);
    scene.add(sun);

    const solid = (geo: THREE.BufferGeometry, color: number) => {
      const mesh = new THREE.Mesh(geo,
        new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45, flatShading: true }));
      group.add(mesh);
      return mesh;
    };

    const knot = solid(new THREE.TorusKnotGeometry(1.5, 0.46, 140, 18), COLORS[0]);
    const shapes = [
      new THREE.IcosahedronGeometry(0.55), new THREE.OctahedronGeometry(0.6),
      new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.TetrahedronGeometry(0.65),
      new THREE.DodecahedronGeometry(0.45), new THREE.TorusGeometry(0.45, 0.14, 8, 24),
    ].map((geo, i) => solid(geo, COLORS[(i + 1) % 3]));

    const dust = new THREE.BufferGeometry();
    dust.setAttribute("position", new THREE.Float32BufferAttribute(
      Array.from({ length: 900 }, () => (Math.random() - 0.5) * 16), 3));
    const points = new THREE.Points(dust,
      new THREE.PointsMaterial({ color: 0xf4f3ef, size: 0.03 }));
    group.add(points);

    const state = { spread: 1 };
    const mouse = { x: 0, y: 0 };
    const a = new THREE.Color(COLORS[0]);
    const b = new THREE.Color(COLORS[1]);

    const draw = (ms: number) => {
      const t = ms / 1000;
      const scroll = Math.min(scrollY / innerHeight, 1);
      knot.rotation.set(t * 0.2, t * 0.3 + scroll * 3, 0);
      (knot.material as THREE.MeshStandardMaterial).color.lerpColors(a, b, (Math.sin(t * 0.6) + 1) / 2);
      shapes.forEach((s, i) => {
        const angle = (i / shapes.length) * Math.PI * 2 + t * 0.25;
        const r = (3.1 + Math.sin(t + i) * 0.3) * (state.spread + scroll);
        s.position.set(Math.cos(angle) * r, Math.sin(angle) * r * 0.7, Math.sin(angle * 2) * 1.2);
        s.rotation.set(t * 0.5 + i, t * 0.4, 0);
      });
      points.rotation.y = t * 0.03;
      group.rotation.x += (mouse.y * 0.6 - group.rotation.x) * 0.05;
      group.rotation.y += (mouse.x * 0.9 - group.rotation.y) * 0.05;
      renderer.render(scene, camera);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.position.x = w > 900 ? 3 : 0;
      group.scale.setScalar(w > 900 ? 1 : 0.6);
      draw(0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const move = (e: PointerEvent) => {
      mouse.x = e.clientX / innerWidth - 0.5;
      mouse.y = e.clientY / innerHeight - 0.5;
    };
    const burst = () =>
      gsap.to(state, { spread: 1.7, duration: 0.5, ease: "power3.out", yoyo: true, repeat: 1 });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    addEventListener("pointermove", move);
    if (!still) addEventListener("pointerdown", burst);

    const visibility = new IntersectionObserver(([entry]) =>
      renderer.setAnimationLoop(entry.isIntersecting && !still ? draw : null));
    visibility.observe(el);

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      visibility.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", burst);
      gsap.killTweensOf(state);
      [knot, ...shapes, points].forEach((o) => {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="hero3d" aria-hidden="true" />;
}