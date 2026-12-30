"use client";

import { useSyncExternalStore } from "react";

/** Every sound is made here, note by note. There are no recordings to download. */

const KEY = "sound";
let on = false;
/** Whether the visitor ever answered the question about sound. */
let asked = true;
let loaded = false;
let ctx: AudioContext | null = null;
let master: GainNode;
/** The street, which sounds dull from inside the shop. */
let street: BiquadFilterNode;
let noise: AudioBuffer;
let rumble: GainNode | null = null;
let place: "street" | "inside" | null = null;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = localStorage.getItem(KEY);
    asked = saved !== null;
    on = saved === "on";
  } catch {
    asked = false; // Storage can be blocked
  }
  // A browser stays silent until the first tap or key, even for somebody who said yes last time
  if (on) for (const e of ["pointerup", "keydown"]) window.addEventListener(e, wake, { once: true });
}

function wake() {
  if (!on) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    street = ctx.createBiquadFilter();
    street.type = "lowpass";
    street.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    document.addEventListener("visibilitychange", () => void (document.hidden || !on ? ctx?.suspend() : ctx?.resume()));
  }
  void ctx.resume();
  setAmbience(place);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useSound = () => useSyncExternalStore(subscribe, () => (load(), on), () => false);
export const useSoundAsked = () => useSyncExternalStore(subscribe, () => (load(), asked), () => true);

export function setSound(to: boolean) {
  load();
  on = to;
  asked = true;
  try {
    localStorage.setItem(KEY, to ? "on" : "off");
  } catch {
    // Storage can be blocked. The answer then lasts until the page closes.
  }
  if (on) {
    wake();
    sounds.scan();
  } else void ctx?.suspend();
  listeners.forEach((l) => l());
}
export const toggleSound = () => setSound(!on);

/** A sound source that starts now, or a little later, and cleans up after itself. */
function voice(from: "noise" | OscillatorType, start: number, length: number, loud: [number, number][], out: AudioNode | AudioParam = master) {
  const c = ctx!;
  const at = c.currentTime + start;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  for (const [t, level] of loud) gain.gain.linearRampToValueAtTime(level, at + t * length);
  let source: OscillatorNode | AudioBufferSourceNode;
  if (from === "noise") {
    source = c.createBufferSource();
    source.buffer = noise;
    source.loop = true;
  } else {
    source = c.createOscillator();
    source.type = from;
  }
  source.connect(gain);
  if (out instanceof AudioParam) gain.connect(out);
  else gain.connect(out);
  source.start(at);
  source.stop(at + length + 0.05);
  return { source, gain, at };
}
/** Bends a pitch or a filter over time. */
const bend = (p: AudioParam, at: number, length: number, points: [number, number][]) =>
  points.forEach(([t, v], i) => (i ? p.exponentialRampToValueAtTime(v, at + t * length) : p.setValueAtTime(v, at)));

const filter = (type: BiquadFilterType, freq: number, q: number, out: AudioNode) => {
  const f = ctx!.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  f.connect(out);
  return f;
};
const beside = (side: number, out: AudioNode) => {
  const p = ctx!.createStereoPanner();
  p.pan.value = side;
  p.connect(out);
  return p;
};

function tone(freq: number, start: number, length: number) {
  const { source, at } = voice("square", start, length, [[0.02, 0.05], [1, 0.0001]]);
  (source as OscillatorNode).frequency.setValueAtTime(freq, at);
}

/** A buzzing voice through two resonances is what makes a mouth: "m-e-ow". */
function meow(side: number) {
  const length = 0.62 + Math.random() * 0.2;
  const high = 0.92 + Math.random() * 0.2;
  const out = beside(side, street);
  const mix = ctx!.createGain();
  for (const [q, level, points] of [
    [5, 1, [[0, 420], [0.25, 1050], [0.6, 950], [1, 420]]],
    [7, 0.6, [[0, 1500], [0.25, 2500], [0.6, 1900], [1, 900]]],
  ] as [number, number, [number, number][]][]) {
    const g = ctx!.createGain();
    g.gain.value = level;
    g.connect(out);
    const f = filter("bandpass", points[0][1], q, g);
    bend(f.frequency, ctx!.currentTime, length, points);
    mix.connect(f);
  }
  const { source, at } = voice("sawtooth", 0, length, [[0.12, 0.44], [0.55, 0.5], [1, 0.0001]], mix);
  bend((source as OscillatorNode).frequency, at, length, [[0, 430 * high], [0.22, 720 * high], [0.6, 640 * high], [1, 400 * high]]);
}

/** An engine that comes closer, passes and leaves, a little lower than it came. */
function car(way: number, soon: number) {
  const length = soon * 2;
  const pan = beside(-way * 0.9, street);
  pan.pan.linearRampToValueAtTime(way * 0.9, ctx!.currentTime + length);
  const swell: [number, number][] = [[0.3, 0.25], [0.5, 1], [0.7, 0.3], [1, 0.0001]];
  const part = (level: number) => swell.map(([t, v]) => [t, v * level] as [number, number]);
  const tyres = voice("noise", 0, length, part(0.2), filter("bandpass", 700, 0.6, pan));
  (tyres.source as AudioBufferSourceNode).playbackRate.value = 0.9;
  for (const [freq, level] of [[62, 0.14], [93, 0.1]]) {
    const { source, at } = voice("sawtooth", 0, length, part(level), filter("lowpass", 420, 0.8, pan));
    bend((source as OscillatorNode).frequency, at, length, [[0, freq * 1.12], [0.42, freq * 1.1], [0.58, freq * 0.9], [1, freq * 0.86]]);
  }
}
function horn(side: number) {
  const out = filter("lowpass", 1900, 0.7, beside(side, street));
  for (const start of [0, 0.2]) for (const freq of [415, 523]) {
    const { source, at } = voice("square", start, 0.13, [[0.08, 0.035], [0.85, 0.035], [1, 0.0001]], out);
    (source as OscillatorNode).frequency.setValueAtTime(freq, at);
  }
}
/** The cashier mumbles in short syllables. */
function talk() {
  for (let i = 0; i < 8; i++) {
    const { source, at } = voice("sawtooth", i * 0.085, 0.07, [[0.15, 0.22], [1, 0.0001]], filter("bandpass", 450 + Math.random() * 700, 3, master));
    (source as OscillatorNode).frequency.setValueAtTime(115 + Math.random() * 45, at);
  }
}
/**
 * No words left, only a grumble through the nose: "hrm! hrm! HRRRMMM".
 * The steps in the wave make it rough, like an old game with too little memory.
 */
let stairs: Float32Array<ArrayBuffer> | null = null;
function angry() {
  stairs ??= new Float32Array(257).map((_, i) => Math.round((i / 128 - 1) * 4) / 4);
  const nose = ctx!.createGain();
  nose.connect(master);
  const crush = ctx!.createWaveShaper();
  crush.curve = stairs;
  for (const [freq, q, level] of [[290, 3, 1.5], [860, 5, 1.1], [2100, 5, 0.4]]) {
    const g = ctx!.createGain();
    g.gain.value = level;
    g.connect(nose);
    crush.connect(filter("bandpass", freq, q, g));
  }
  for (const [start, length, pitch, level] of [[0, 0.19, 1.05, 0.7], [0.3, 0.19, 1.15, 0.75], [0.62, 1.05, 1.3, 0.95]]) {
    // The throat opens and closes some thirty times a second
    const growl = ctx!.createGain();
    growl.gain.value = 0.68;
    growl.connect(crush);
    const flutter = voice("square", start, length, [[0.01, 0.32], [1, 0.32]], growl.gain);
    (flutter.source as OscillatorNode).frequency.setValueAtTime(31, flutter.at);
    const { source, at } = voice("sawtooth", start, length, [[0.1, level], [0.7, level], [1, 0.0001]], growl);
    bend((source as OscillatorNode).frequency, at, length, [[0, 118 * pitch], [0.25, 152 * pitch], [1, 78 * pitch]]);
    voice("noise", start, 0.09, [[0.2, 0.12], [1, 0.0001]], filter("bandpass", 1300, 1, nose)); // the "h"
  }
}
/** A big old switch. */
const click = (side: number) => {
  const out = beside(side, master);
  voice("noise", 0, 0.03, [[0.05, 0.5], [1, 0.0001]], filter("bandpass", 2300, 1.4, out));
  voice("noise", 0.05, 0.05, [[0.05, 0.45], [1, 0.0001]], filter("bandpass", 900, 1.6, out));
};
const step = () => voice("noise", 0, 0.05, [[0.1, 0.16], [1, 0.0001]], filter("lowpass", 520, 1, master));

const sounds = {
  key: () => tone(660, 0, 0.06),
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
  talk,
  angry,
  click,
  step,
  meow,
  car,
  horn,
};
export type Sound = keyof typeof sounds;

/** Silent until the visitor turns sound on. `a` and `b` are a side (-1 to 1) and a time, for the sounds that have them. */
export function play(name: Sound, a = 0, b = 2) {
  if (on && ctx?.state === "running") sounds[name](a, b);
}

/** The city around the shop: open air outside, a murmur inside, nothing elsewhere. */
export function setAmbience(to: typeof place) {
  place = to;
  if (!ctx || !on) return;
  if (!rumble) {
    rumble = ctx.createGain();
    rumble.gain.value = 0;
    rumble.connect(street);
    const hum = ctx.createBufferSource();
    hum.buffer = noise;
    hum.loop = true;
    hum.playbackRate.value = 0.5;
    hum.connect(filter("lowpass", 260, 0.5, rumble));
    hum.start();
  }
  const now = ctx.currentTime;
  rumble.gain.setTargetAtTime(place ? 0.09 : 0, now, 0.5);
  street.frequency.setTargetAtTime(place === "inside" ? 380 : 9000, now, 0.4);
}
