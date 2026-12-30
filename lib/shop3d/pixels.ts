import * as THREE from "three";
import { icons, INK, packFill, shapes, type Pack } from "@/lib/art";

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** Repeatable randomness, so the shop looks the same on every visit. */
export function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paint(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  draw(c, w, h);
  return canvas;
}

export function texture(w: number, h: number, draw: Draw) {
  const t = new THREE.CanvasTexture(paint(w, h, draw));
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

export function speckle(c: CanvasRenderingContext2D, w: number, h: number, colors: string[], n: number, seed = 1) {
  const r = dice(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = pick(r, colors);
    c.fillRect(Math.floor(r() * w), Math.floor(r() * h), r() > 0.8 ? 2 : 1, 1);
  }
}

export const bricks =
  (tones: string[], mortar: string, light: string, dark: string): Draw =>
  (c, w, h) => {
    const r = dice(7);
    c.fillStyle = mortar;
    c.fillRect(0, 0, w, h);
    for (let y = 0, row = 0; y < h; y += 8, row++) {
      for (let x = row % 2 ? -8 : 0; x < w; x += 16) {
        c.fillStyle = pick(r, tones);
        c.fillRect(x, y, 15, 7);
        c.fillStyle = light;
        c.fillRect(x, y, 15, 1);
        c.fillStyle = dark;
        c.fillRect(x, y + 6, 15, 1);
        c.fillRect(x + 14, y, 1, 7);
        for (let i = 0; i < 4; i++) c.fillRect(x + 1 + Math.floor(r() * 12), y + 1 + Math.floor(r() * 5), 1, 1);
      }
    }
  };

export const planks =
  (tones: string[], gap: string, grain: string, size = 8): Draw =>
  (c, w, h) => {
    const r = dice(11);
    for (let y = 0; y < h; y += size) {
      c.fillStyle = pick(r, tones);
      c.fillRect(0, y, w, size);
      c.fillStyle = grain;
      for (let i = 0; i < w / 5; i++) c.fillRect(Math.floor(r() * w), y + 1 + Math.floor(r() * (size - 2)), 2 + Math.floor(r() * 7), 1);
      c.fillStyle = "#ffffff22";
      c.fillRect(0, y, w, 1);
      c.fillStyle = gap;
      c.fillRect(0, y + size - 1, w, 1);
      c.fillRect(Math.floor(r() * w), y, 1, size);
    }
  };

export const checker =
  (a: string, b: string): Draw =>
  (c, w, h) => {
    const s = w / 2;
    [a, b, b, a].forEach((color, i) => {
      const x = (i % 2) * s;
      const y = Math.floor(i / 2) * s;
      c.fillStyle = color;
      c.fillRect(x, y, s, s);
      c.fillStyle = "#ffffff55";
      c.fillRect(x, y, s, 1);
      c.fillRect(x, y, 1, s);
      c.fillStyle = "#1b143344";
      c.fillRect(x, y + s - 1, s, 1);
      c.fillRect(x + s - 1, y, 1, s);
      c.fillStyle = "#ffffff30";
      for (let k = 0; k < s / 3; k++) c.fillRect(x + 4 + k, y + s / 2 - k, 2, 1);
    });
    speckle(c, w, h, ["#1b143318", "#ffffff22", "#7a5a3a22"], (w * h) / 22, 5);
  };

/** Shop wall: plaster above, glazed tiles below, a rail between them. */
export const shopWall: Draw = (c, w, h) => {
  c.fillStyle = "#f3d9a4";
  c.fillRect(0, 0, w, h);
  speckle(c, w, h, ["#e9c98c", "#f9e4b8", "#e2bf80"], (w * h) / 14, 3);
  const top = Math.floor(h * 0.62);
  for (let y = top; y < h; y += 8) {
    for (let x = 0; x < w; x += 8) {
      const odd = (x + y) % 16 === 0;
      c.fillStyle = odd ? "#1f8f86" : "#2aa79b";
      c.fillRect(x, y, 8, 8);
      c.fillStyle = "#7fe0d2";
      c.fillRect(x + 1, y + 1, 5, 1);
      c.fillRect(x + 1, y + 1, 1, 3);
      c.fillStyle = "#11645f";
      c.fillRect(x, y + 7, 8, 1);
      c.fillRect(x + 7, y, 1, 8);
    }
  }
  c.fillStyle = "#6e3b1c";
  c.fillRect(0, top - 5, w, 5);
  c.fillStyle = "#b36b38";
  c.fillRect(0, top - 5, w, 2);
};

export const metal =
  (base: string): Draw =>
  (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    const r = dice(21);
    for (let y = 0; y < h; y++) {
      c.fillStyle = r() > 0.5 ? "#ffffff12" : "#1b143312";
      c.fillRect(0, y, w, 1);
    }
    c.fillStyle = "#ffffff44";
    c.fillRect(0, 0, 2, h);
    c.fillRect(0, 0, w, 1);
    c.fillStyle = "#1b143355";
    c.fillRect(w - 2, 0, 2, h);
    c.fillRect(0, h - 2, w, 2);
    for (const [x, y] of [[4, 4], [w - 6, 4], [4, h - 7], [w - 6, h - 7]]) {
      c.fillStyle = "#1b143366";
      c.fillRect(x, y, 2, 2);
      c.fillStyle = "#ffffff88";
      c.fillRect(x, y, 1, 1);
    }
  };

export const stripes: Draw = (c, w, h) => {
  for (let i = 0; i < 2; i++) {
    const x = (i * w) / 2;
    c.fillStyle = i ? "#fff3d6" : "#d8293f";
    c.fillRect(x, 0, w / 2, h);
    c.fillStyle = "#ffffff33";
    c.fillRect(x + 1, 0, 2, h);
    c.fillStyle = "#1b143326";
    c.fillRect(x + w / 2 - 3, 0, 3, h);
  }
  const r = dice(4);
  c.fillStyle = "#1b143312";
  for (let i = 0; i < 50; i++) c.fillRect(Math.floor(r() * w), Math.floor(r() * h), 1, 3);
};

export const slabs =
  (base: string, line: string): Draw =>
  (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, ["#ffffff2e", "#1b143320", "#1b143312"], (w * h) / 8, 9);
    c.fillStyle = line;
    c.fillRect(0, h - 1, w, 1);
    c.fillRect(0, h / 2 - 1, w, 1);
    c.fillRect(w - 1, 0, 1, h / 2);
    c.fillRect(w / 2, h / 2, 1, h / 2);
    c.fillStyle = "#ffffff40";
    c.fillRect(0, 0, w, 1);
    c.fillRect(0, h / 2, w, 1);
  };

/** Sky with ordered dithering, clouds and a far town. */
export const sky: Draw = (c, w, h) => {
  const steps = ["#4aa9f5", "#63b8fb", "#7fc8ff", "#9ed7ff", "#bce5ff", "#d8f1ff"];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < h; y++) {
    const v = (y / (h * 0.8)) * (steps.length - 1);
    for (let x = 0; x < w; x++) {
      const up = v % 1 > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? 1 : 0;
      c.fillStyle = steps[Math.min(steps.length - 1, Math.floor(v) + up)];
      c.fillRect(x, y, 1, 1);
    }
  }
  const r = dice(33);
  for (let i = 0; i < 9; i++) {
    const cx = r() * w;
    const cy = h * (0.14 + r() * 0.42);
    for (const [color, dy] of [["#cfe9fb", 3], ["#ffffff", 0]] as const) {
      c.fillStyle = color;
      const b = dice(i + 50);
      for (let k = 0; k < 9; k++) {
        const bw = 8 + b() * 16;
        const bh = 3 + b() * 6;
        c.fillRect(Math.round(cx + (k - 4) * 6 - bw / 2), Math.round(cy - bh + dy - (4 - Math.abs(k - 4))), Math.round(bw), Math.round(bh));
      }
    }
  }
  for (const [color, lit, base, max] of [["#a8cfe6", "#b9dcf0", 0.72, 26], ["#86b4d1", "#a9d0e6", 0.78, 20]] as const) {
    for (let x = 0; x < w; ) {
      const bw = 10 + Math.floor(r() * 18);
      const top = Math.floor(h * base - r() * max);
      c.fillStyle = color;
      c.fillRect(x, top, bw, h);
      c.fillStyle = lit;
      c.fillRect(x, top, 2, h);
      for (let wy = top + 4; wy < h * 0.85; wy += 6) for (let wx = x + 4; wx < x + bw - 3; wx += 5) if (r() > 0.35) c.fillRect(wx, wy, 2, 3);
      x += bw;
    }
  }
};

/** Front of a neighbouring building. */
export const facade =
  (wall: string, shutter: string, seed: number): Draw =>
  (c, w, h) => {
    const r = dice(seed);
    c.fillStyle = wall;
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, ["#ffffff33", "#1b143314", "#7a4a2a1c"], (w * h) / 12, seed);
    c.fillStyle = "#1b143333";
    c.fillRect(0, 5, w, 2);
    c.fillStyle = "#ffffff55";
    c.fillRect(0, 0, w, 5);
    for (let y = 16; y < h - 34; y += 38) {
      for (let x = 12; x < w - 20; x += 34) {
        c.fillStyle = "#1b1433aa";
        c.fillRect(x - 1, y - 1, 18, 24);
        c.fillStyle = r() > 0.6 ? "#ffe9a6" : "#5e93b5";
        c.fillRect(x, y, 16, 22);
        c.fillStyle = "#ffffff55";
        c.fillRect(x + 2, y + 2, 4, 8);
        c.fillStyle = shutter;
        c.fillRect(x - 6, y, 6, 22);
        c.fillRect(x + 16, y, 6, 22);
        c.fillStyle = "#1b143340";
        for (let k = 2; k < 22; k += 3) {
          c.fillRect(x - 6, y + k, 6, 1);
          c.fillRect(x + 16, y + k, 6, 1);
        }
        c.fillStyle = "#fff3d6";
        c.fillRect(x - 3, y + 23, 22, 2);
      }
    }
    c.fillStyle = "#1b143326";
    c.fillRect(0, h - 10, w, 10);
  };

export function drawPack(c: CanvasRenderingContext2D, pack: Pack) {
  const fill = packFill(pack.color);
  const { rects, icon: at } = shapes[pack.shape];
  for (const [x, y, w, h, key] of rects) {
    c.fillStyle = fill[key as keyof typeof fill];
    c.fillRect(x, y, w, h);
  }
  c.fillStyle = INK;
  icons[pack.icon].forEach((row, y) => [...row].forEach((p, x) => p === "X" && c.fillRect(at[0] + x, at[1] + y, 1, 1)));
}

/** Smooth painted steel: light comes from above, with one bright edge. */
export const enamel =
  (base: string): Draw =>
  (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i < 3 ? `rgba(255,255,255,${0.1 - i * 0.035})` : `rgba(27,20,51,${(i - 2) * 0.035})`;
      c.fillRect(0, Math.floor((i * h) / 6), w, Math.ceil(h / 6));
    }
    c.fillStyle = "#ffffff50";
    c.fillRect(1, 1, 1, h - 2);
    c.fillStyle = "#1b143330";
    c.fillRect(w - 1, 0, 1, h);
  };

/** A potted plant, drawn leaf by leaf. */
export const plant: Draw = (c, w, h) => {
  const r = dice(18);
  for (let i = 0; i < 46; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.6;
    const len = 8 + r() * 15;
    c.fillStyle = pick(r, ["#1f6b36", "#2f8f46", "#46ad4f", "#79cf62"]);
    for (let k = 0; k < len; k++) {
      const s = k < len * 0.7 ? 2 : 1;
      c.fillRect(Math.round(w / 2 + Math.cos(a) * k), Math.round(h - 12 + Math.sin(a) * k + (k * k) / 60), s, s);
    }
  }
  c.fillStyle = "#8f3f22";
  c.fillRect(w / 2 - 7, h - 11, 14, 11);
  c.fillStyle = "#c4623a";
  c.fillRect(w / 2 - 8, h - 12, 16, 3);
  c.fillRect(w / 2 - 6, h - 9, 3, 8);
};

/**
 * Turns a small drawing into a solid object: one little block for every pixel.
 * Its origin is at the middle of the bottom edge.
 */
export function voxels(canvas: HTMLCanvasElement, height: number, depth: number) {
  const { width: w, height: h } = canvas;
  const data = canvas.getContext("2d")!.getImageData(0, 0, w, h).data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127;
  const s = height / h;
  const d = depth / 2;
  const position: number[] = [];
  const normal: number[] = [];
  const colors: number[] = [];
  const color = new THREE.Color();
  const quad = (p: number[][], n: number[]) => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      position.push(...p[i]);
      normal.push(...n);
      colors.push(color.r, color.g, color.b);
    }
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!solid(x, y)) continue;
      const i = (y * w + x) * 4;
      color.setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, THREE.SRGBColorSpace);
      const [l, r, t, b] = [(x - w / 2) * s, (x + 1 - w / 2) * s, (h - y) * s, (h - y - 1) * s];
      quad([[l, b, d], [r, b, d], [r, t, d], [l, t, d]], [0, 0, 1]);
      quad([[r, b, -d], [l, b, -d], [l, t, -d], [r, t, -d]], [0, 0, -1]);
      if (!solid(x - 1, y)) quad([[l, b, -d], [l, b, d], [l, t, d], [l, t, -d]], [-1, 0, 0]);
      if (!solid(x + 1, y)) quad([[r, b, d], [r, b, -d], [r, t, -d], [r, t, d]], [1, 0, 0]);
      if (!solid(x, y - 1)) quad([[l, t, d], [r, t, d], [r, t, -d], [l, t, -d]], [0, 1, 0]);
      if (!solid(x, y + 1)) quad([[l, b, -d], [r, b, -d], [r, b, d], [l, b, d]], [0, -1, 0]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return g;
}
