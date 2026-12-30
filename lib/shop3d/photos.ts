import * as THREE from "three";
import { paint, speckle, texture } from "./pixels";

/** The three pictures on the right wall. From across the room they are a handful of big pixels; up close they get sharp. */

/** The middle of the row. One unit is one metre. */
export const ROW_OF_PHOTOS = { x: 5.06, y: 1.95, z: -2.45 };
/** They hang like in a gallery: all the same height, with the same space in between, in a row this wide at most. */
const ROW = { w: 2.7, h: 0.66, gap: 0.17, edge: 0.1 };
/** How many pixels wide a picture is on its way to sharp, and how long each step lasts. */
const STEPS = [12, 22, 44, 88];
const PACE = 170;

type Frame = { group: THREE.Group; w: number; h: number; looks: THREE.Texture[]; picture: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; edge: THREE.Mesh; mount: THREE.Mesh };

const smooth = (map: THREE.Texture) => {
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  return map;
};

/** An empty frame: a little camera, and a word that says there is more to come. */
const empty = (word: (c: CanvasRenderingContext2D, x: number, y: number, max: number) => void) =>
  texture(64, 80, (c, w, h) => {
    c.fillStyle = "#2b3566";
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, ["#33407a", "#252e5a"], 260, 5);
    c.fillStyle = "#fff3d6";
    c.fillRect(17, 24, 30, 20);
    c.fillRect(25, 20, 12, 4);
    c.fillStyle = "#d8293f";
    c.fillRect(17, 28, 30, 3);
    c.fillStyle = "#1b1433";
    c.fillRect(26, 27, 12, 14);
    c.fillRect(25, 29, 14, 10);
    c.fillStyle = "#8fdcff";
    c.fillRect(28, 30, 8, 8);
    c.fillStyle = "#ffffff";
    c.fillRect(29, 31, 3, 3);
    c.fillStyle = "#ffcb3d";
    c.fillRect(42, 25, 3, 2);
    word(c, w / 2, 60, w - 8);
  });

export function makePhotos(
  room: THREE.Object3D,
  files: string[],
  wood: THREE.Material,
  word: (c: CanvasRenderingContext2D, x: number, y: number, max: number) => void,
) {
  const soon = empty(word);
  const cream = new THREE.MeshBasicMaterial({ color: "#f4e8cc" });
  let gone = false;
  let since = 0;
  let near = false;

  /** Width divided by height, for each picture. */
  const shapes = [0.8, 0.8, 0.8];
  const row = { w: 0, h: 0 };
  function hang() {
    const between = 2 * ROW.gap + 3 * ROW.edge;
    const h = Math.min(ROW.h, (ROW.w - between) / shapes.reduce((a, b) => a + b));
    row.w = h * shapes.reduce((a, b) => a + b) + between;
    row.h = h + ROW.edge;
    let z = ROW_OF_PHOTOS.z - row.w / 2;
    frames.forEach((f, i) => {
      f.h = h;
      f.w = h * shapes[i];
      f.group.position.z = z + (f.w + ROW.edge) / 2;
      z += f.w + ROW.edge + ROW.gap;
      f.picture.scale.set(f.w, h, 1);
      f.mount.scale.set(f.w + 0.036, h + 0.036, 1);
      f.edge.scale.set(f.w + ROW.edge, h + ROW.edge, 1);
    });
  }

  const frames = [0, 1, 2].map((i): Frame => {
    const group = new THREE.Group();
    group.position.set(ROW_OF_PHOTOS.x, ROW_OF_PHOTOS.y, ROW_OF_PHOTOS.z);
    group.rotation.y = -Math.PI / 2;
    group.userData.target = `photo:${i}`;
    room.add(group);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.05), wood);
    const mount = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), cream);
    mount.position.z = 0.027;
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soon, toneMapped: false }));
    picture.position.z = 0.031;
    group.add(edge, mount, picture);
    return { group, w: 0, h: 0, looks: [soon], picture, edge, mount };
  });
  hang();

  frames.forEach((f, i) => {
    if (!files[i]) return;
    const image = new Image();
    image.src = files[i];
    image.decode().then(() => {
      if (gone) return;
      const { naturalWidth: w, naturalHeight: h } = image;
      const coarse = STEPS.map((size) => {
        const tall = Math.max(1, Math.round((size * h) / w));
        return texture(size, tall, (c) => {
          // Halving first gives calmer colours than one big jump
          const half = paint(size * 4, tall * 4, (t) => t.drawImage(image, 0, 0, size * 4, tall * 4));
          c.imageSmoothingEnabled = true;
          c.drawImage(half, 0, 0, size, tall);
        });
      });
      const sharp = smooth(new THREE.Texture(image));
      sharp.needsUpdate = true;
      f.looks = [...coarse, sharp];
      f.picture.material.map = near ? sharp : coarse[0];
      shapes[i] = w / h;
      hang();
    }, () => {}); // A picture that does not load leaves its frame empty
  });

  return {
    frames,
    /** The size of the whole row. */
    row,
    /** Up close or not. */
    approach(to: boolean, now: number) {
      if (to === near) return;
      near = to;
      since = now;
    },
    update(now: number, calm: boolean) {
      const step = calm ? 99 : Math.floor((now - since) / PACE);
      for (const f of frames) {
        const last = f.looks.length - 1;
        const map = f.looks[near ? Math.min(step, last) : Math.max(0, last - step)];
        f.picture.material.map = map;
      }
    },
    light(k: number) {
      cream.color.set("#f4e8cc").multiplyScalar(k);
      frames.forEach((f) => f.picture.material.color.setScalar(k));
    },
    dispose() {
      gone = true;
      frames.forEach((f) => f.looks.forEach((t) => t.dispose()));
    },
  };
}
