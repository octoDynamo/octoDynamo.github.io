import * as THREE from "three";
import { dice } from "./pixels";

const key = (x: number, y: number, z: number) => (x + 128) * 65536 + (y + 128) * 256 + z + 128;

/** A figure made of small cubes. x goes right, y up and z to the front. */
export class Blocks {
  private cells = new Map<number, [number, number, number, string]>();

  set(x: number, y: number, z: number, color: string) {
    this.cells.set(key(x, y, z), [x, y, z, color]);
    return this;
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    return this.round(x, y, z, w, h, d, 0, color);
  }
  /** A box with rounded corners. With `when`, only the cubes it accepts. */
  round(x: number, y: number, z: number, w: number, h: number, d: number, r: number, color: string, when?: (x: number, y: number, z: number) => boolean) {
    const beyond = (i: number, n: number) => Math.max(0, r - i - 0.5, i + 0.5 - (n - r));
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) {
      if (Math.hypot(beyond(i, w), beyond(j, h), beyond(k, d)) > r) continue;
      if (!when || when(x + i, y + j, z + k)) this.set(x + i, y + j, z + k, color);
    }
    return this;
  }

  /** One mesh, without the sides nobody can see. `grain` makes the cubes differ slightly in tone. */
  geometry(size: number, grain = 0.05) {
    const position: number[] = [];
    const normal: number[] = [];
    const colors: number[] = [];
    const color = new THREE.Color();
    const r = dice(this.cells.size);
    const sides = [
      [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]],
      [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]],
      [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]],
      [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
      [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]],
      [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]],
    ];
    for (const [x, y, z, tone] of this.cells.values()) {
      color.set(tone).multiplyScalar(1 + (r() - 0.5) * 2 * grain);
      for (const [[n], corners] of sides.map(([a, b]) => [[a as number[]], b as number[][]] as const)) {
        if (this.cells.has(key(x + n[0], y + n[1], z + n[2]))) continue;
        for (const i of [0, 1, 2, 0, 2, 3]) {
          const c = corners[i];
          position.push((x + c[0]) * size, (y + c[1]) * size, (z + c[2]) * size);
          normal.push(...n);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }
}
