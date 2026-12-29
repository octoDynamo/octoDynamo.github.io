import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Glues everything that never moves into one mesh per material, so a phone draws dozens of things
 * instead of a thousand. Leaves `keep`, and whatever can be clicked by itself, alone.
 */
export function bake(root: THREE.Object3D, keep: Set<THREE.Object3D>) {
  root.updateWorldMatrix(true, true);
  const back = root.matrixWorld.clone().invert();
  const piles = new Map<string, { sample: THREE.Mesh; parts: THREE.BufferGeometry[] }>();
  const done: THREE.Mesh[] = [];

  const walk = (o: THREE.Object3D) => {
    if (o !== root && (keep.has(o) || o.userData.target)) return;
    const m = o as THREE.Mesh;
    if (m.isMesh && !Array.isArray(m.material) && !m.material.transparent) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(back, m.matrixWorld));
      const key = [m.material.uuid, m.castShadow, m.receiveShadow, Object.keys(g.attributes).sort()].join();
      const pile = piles.get(key) ?? { sample: m, parts: [] };
      pile.parts.push(g);
      piles.set(key, pile);
      done.push(m);
    }
    o.children.forEach(walk);
  };
  walk(root);

  for (const { sample, parts } of piles.values()) {
    const m = new THREE.Mesh(mergeGeometries(parts), sample.material);
    m.castShadow = sample.castShadow;
    m.receiveShadow = sample.receiveShadow;
    root.add(m);
    parts.forEach((p) => p.dispose());
  }
  for (const m of done) if (m !== root) {
    m.removeFromParent();
    m.geometry.dispose();
  }
}
