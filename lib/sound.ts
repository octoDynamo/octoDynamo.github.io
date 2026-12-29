"use client";

import { useSyncExternalStore } from "react";

let on = false;
let ctx: AudioContext | null = null;
const listeners = new Set<() => void>();

export const useSound = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
    () => false,
  );

function tone(freq: number, start: number, length: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.05, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

const sounds = {
  key: () => tone(660, 0, 0.06),
  wrong: () => tone(140, 0, 0.25),
  drop: () => {
    tone(420, 0, 0.08);
    tone(260, 0.09, 0.08);
    tone(120, 0.34, 0.14);
  },
  door: () => {
    tone(880, 0, 0.18);
    tone(1175, 0.14, 0.3);
  },
  scan: () => tone(1180, 0, 0.12),
  print: () => {
    for (let i = 0; i < 14; i++) tone(i % 2 ? 210 : 250, i * 0.09, 0.05);
  },
};

/** Silent until the visitor turns sound on. */
export function play(name: keyof typeof sounds) {
  if (on) sounds[name]();
}

export function toggleSound() {
  on = !on;
  if (on) {
    ctx ??= new AudioContext();
    void ctx.resume();
    sounds.scan();
  }
  listeners.forEach((l) => l());
}
