"use client";

import { useState } from "react";

export type Sfx = "tick" | "click" | "whoosh";

let ctx: AudioContext | null = null;
let enabled = false;

export function play(kind: Sfx) {
  if (!ctx || !enabled) return;
  const [from, to, length, volume] = {
    tick: [1400, 1100, 0.04, 0.03],
    click: [260, 90, 0.12, 0.1],
    whoosh: [120, 700, 0.25, 0.04],
  }[kind];
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(t + length);
}

export function useSound() {
  const [on, setOn] = useState(false);
  const toggle = () => {
    ctx ??= new AudioContext();
    void ctx.resume();
    enabled = !enabled;
    setOn(enabled);
    play("click");
  };
  return [on, toggle] as const;
}