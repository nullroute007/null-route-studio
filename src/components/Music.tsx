"use client";

import { useEffect, useRef, useState } from "react";

const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];

export default function Music() {
  const [on, setOn] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const timer = useRef<number>(0);

  const stop = () => {
    clearInterval(timer.current);
    void audio.current?.close();
    audio.current = null;
  };
  useEffect(() => stop, []);

  const start = () => {
    const ctx = (audio.current = new AudioContext());
    let step = 0;
    const note = (freq: number, at: number, length: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + length * 0.3);
      gain.gain.linearRampToValueAtTime(0, at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + length);
    };
    const bar = () => {
      const chord = CHORDS[step++ % CHORDS.length];
      const t = ctx.currentTime;
      chord.forEach((f) => note(f, t, 4.5, 0.025)); // naram pad
      [0, 1, 2, 1, 2, 0].forEach((n, i) => note(chord[n] * 2, t + i * 0.66, 0.6, 0.02)); // melody
    };
    bar();
    timer.current = window.setInterval(bar, 4000);
  };

  return (
    <button className="music" aria-pressed={on} onClick={() => { if (on) stop(); else start(); setOn(!on); }}>
      Music {on ? "on" : "off"}
    </button>
  );
}