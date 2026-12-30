import * as THREE from "three";
import { snacks } from "@/content/personal";
import { projects, type Code } from "@/content/projects";
import { bake } from "./bake";
import { makeCashier, makeCat, makeTraffic } from "./cast";
import { makePhotos } from "./photos";
import {
  bricks, checker, dice, drawPack, enamel, facade, metal, paint, planks, plant, shopWall, sky, slabs, speckle, stripes, texture, voxels,
} from "./pixels";

export type Signs = { shop: string; open: string; snacks: string; checkout: string; model: string; label: string; soon: string };

type Mat = THREE.Material | THREE.Material[];
const INK = "#1b1433";

/** Builds the street and the shop. One unit is one metre; the shop front stands at z = 0. */
/** Distance between two rows, and two columns, in the vending machine. */
export const ROW = 0.25;
export const COL = 0.245;
/** Its top left corner, seen from the front. */
export const CORNER = { x: -0.65, y: 1.915 };
/** The light switch. */
export const SWITCH = { x: -5.09, y: 1.62, z: -2.35 };

export function buildWorld(scene: THREE.Scene, signs: Signs, photoFiles: string[], font: string, light: boolean) {
  const lambert = (map: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) =>
    new THREE.MeshLambertMaterial({ map, ...extra });
  /** One material per colour, so that things of the same colour can be drawn together. */
  const once = <T,>(make: (color: string) => T) => {
    const made = new Map<string, T>();
    return (color: string) => made.get(color) ?? made.set(color, make(color)).get(color)!;
  };
  const plain = once((color) => new THREE.MeshLambertMaterial({ color }));
  const glow = once((color) => new THREE.MeshBasicMaterial({ color }));
  const lit = (map: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ map, ...extra });

  /** Things that go dark with the lights. */
  const powered: { mat: THREE.MeshBasicMaterial; color: THREE.Color }[] = [];
  const wired = (mat: THREE.MeshBasicMaterial) => (powered.push({ mat, color: mat.color.clone() }), mat);

  /** A box whose texture keeps its size in metres on every side. */
  function box(parent: THREE.Object3D, [w, h, d]: number[], [x, y, z]: number[], mat: Mat, metres = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (metres) {
      const uv = g.attributes.uv;
      const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let i = 0; i < 24; i++) {
        const [u, v] = sizes[Math.floor(i / 4)];
        uv.setXY(i, (uv.getX(i) * u) / metres, (uv.getY(i) * v) / metres);
      }
    }
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function plane(parent: THREE.Object3D, w: number, h: number, [x, y, z]: number[], mat: THREE.Material, repeat = [1, 1]) {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat[0], uv.getY(i) * repeat[1]);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const group = (parent: THREE.Object3D, x: number, y: number, z: number, turn = 0, target?: string) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    if (target) g.userData.target = target;
    parent.add(g);
    return g;
  };
  const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, max: number) => {
    // Letters without the soft grey edge a browser gives them, so they stay pixels
    const { width: w, height: h } = c.canvas;
    const own = paint(w, h, (t) => {
      t.fillStyle = color;
      t.textAlign = "center";
      t.textBaseline = "middle";
      t.font = `${size}px ${font}`;
      t.fillText(s, x, y, max);
      const all = t.getImageData(0, 0, w, h);
      for (let i = 3; i < all.data.length; i += 4) all.data[i] = all.data[i] > 110 ? 255 : 0;
      t.putImageData(all, 0, 0);
    });
    c.drawImage(own, 0, 0);
  };
  const solid = new THREE.MeshLambertMaterial({ vertexColors: true });
  const figure = (parent: THREE.Object3D, g: THREE.BufferGeometry, [x, y, z]: number[], turn = 0) => {
    const m = new THREE.Mesh(g, solid);
    m.position.set(x, y, z);
    m.rotation.y = turn;
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  const wood = lambert(texture(64, 64, planks(["#9b5a2e", "#a5622f", "#8c4f27"], "#5a2f16", "#7c4420")));
  const darkWood = lambert(texture(64, 64, planks(["#5e3420", "#67391f", "#542d1a"], "#2f170c", "#44230f")));
  const wall = lambert(texture(64, 64, bricks(["#f0b53a", "#e9aa2d", "#f6c250", "#e39f28"], "#b9791d", "#ffd97a", "#bd7c1c")));
  const redPaint = lambert(texture(48, 48, metal("#c4283d")));
  const cream = plain("#fff3d6");
  const ink = plain(INK);
  const packs = new Map(
    projects.map((p) => [p.code, paint(16, 20, (c) => drawPack(c, p.pack))] as const),
  );
  const shapes = new Map<string, THREE.BufferGeometry>();
  const packShape = (code: Code, height: number) => {
    const key = `${code} ${height}`;
    return shapes.get(key) ?? shapes.set(key, voxels(packs.get(code)!, height, height * 0.28)).get(key)!;
  };

  // ---------------------------------------------------------------- street
  const street = new THREE.Group();
  scene.add(street);
  const skyMat = lit(texture(480, 200, sky), { fog: false, depthWrite: false });
  plane(street, 110, 46, [0, 15.5, -34], skyMat);
  const pavement = lambert(texture(64, 64, slabs("#c9b9cf", "#8f7f9c")));
  plane(street, 44, 4, [0, 0, 1.2], pavement, [22, 2]).rotation.x = -Math.PI / 2;
  const kerb = plain("#a897b3");
  box(street, [44, 0.16, 0.22], [0, -0.06, 3.3], kerb);
  const asphalt = lambert(
    texture(64, 64, (c, w, h) => {
      c.fillStyle = "#5a5470";
      c.fillRect(0, 0, w, h);
      speckle(c, w, h, ["#6b6583", "#4c465f", "#7a7492", "#443e57"], 900, 2);
    }),
  );
  plane(street, 44, 18, [0, -0.13, 12.4], asphalt, [22, 9]).rotation.x = -Math.PI / 2;
  for (let i = -8; i <= 8; i++) box(street, [1.3, 0.01, 0.14], [i * 2.6, -0.12, 6.4], cream);
  for (const [x, w, h, color, shutter, seed] of [
    [-9.6, 7.6, 3.9, "#e79a86", "#2d7f78", 3],
    [9.7, 7.8, 3.7, "#a9d3c2", "#a14a5b", 8],
    [-17, 7, 5.2, "#efd9a8", "#4a6aa8", 13],
    [17.2, 7, 5, "#dcb4d6", "#6a4a88", 21],
  ] as const) {
    const front = lambert(texture(Math.round(w * 24), Math.round(h * 24), facade(color, shutter, seed)));
    const side = plain(color);
    box(street, [w, h, 7], [x, h / 2, -3.6], [side, side, side, side, front, side]);
    box(street, [w + 0.2, 0.18, 0.4], [x, h + 0.05, -0.05], cream);
  }

  // ---------------------------------------------------------------- shop front
  const front = new THREE.Group();
  scene.add(front);
  const W = 5.2;
  const piece = (x0: number, x1: number, y0: number, y1: number) =>
    box(front, [x1 - x0, y1 - y0, 0.2], [(x0 + x1) / 2, (y0 + y1) / 2, -0.1], wall, 2);
  piece(-W, W, 2.55, 4.1);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W, -0.8] : [0.8, W];
    piece(a, b, 0, 0.85);
    if (s < 0) {
      piece(-W, -4.5, 0.85, 2.55);
      piece(-1.35, -0.8, 0.85, 2.55);
    } else {
      piece(0.8, 1.35, 0.85, 2.55);
      piece(4.5, W, 0.85, 2.55);
    }
    // Window: frame, bars, sill, display and glass
    const cx = s * 2.925;
    for (const y of [0.85, 2.55]) box(front, [3.25, 0.1, 0.3], [cx, y, -0.06], darkWood, 2);
    for (const x of [-1.6, 0, 1.6]) box(front, [0.08, 1.7, 0.26], [cx + x, 1.7, -0.06], darkWood, 2);
    box(front, [3.15, 0.06, 0.62], [cx, 0.88, -0.5], wood, 2);
    const glass = new THREE.MeshBasicMaterial({
      map: texture(64, 36, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = "#bfeaff22";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#ffffff66";
        for (let y = 0; y < h; y++) {
          c.fillRect(22 - Math.floor(y / 2), y, 5, 1);
          c.fillRect(30 - Math.floor(y / 2), y, 2, 1);
        }
      }),
      transparent: true,
      depthWrite: false,
    });
    plane(front, 3.15, 1.65, [cx, 1.7, 0], glass, [2, 1]);
  }
  // Goods in the windows
  projects.forEach((p, i) => {
    for (const s of [-1, 1]) figure(front, packShape(p.code, 0.5), [s * 2.925 + (i / (projects.length - 1) - 0.5) * 2.72, 0.91, -0.42 - (i % 2) * 0.16], s * 0.1);
  });
  // Roof edge, sign and bulbs
  box(front, [W * 2 + 0.3, 0.22, 0.5], [0, 4.2, -0.05], cream);
  box(front, [W * 2 + 0.1, 0.08, 0.36], [0, 4.05, -0.03], darkWood, 2);
  const signMap = texture(200, 40, (c, w, h) => {
    c.fillStyle = "#1c2a94";
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, ["#22329f", "#182585"], 700, 6);
    c.fillStyle = "#ffcb3d";
    c.fillRect(3, 3, w - 6, 1);
    c.fillRect(3, h - 4, w - 6, 1);
    c.fillRect(3, 3, 1, h - 6);
    c.fillRect(w - 4, 3, 1, h - 6);
    text(c, signs.shop, w / 2 + 2, h / 2 + 3, 38, "#0d1550", w - 16);
    text(c, signs.shop, w / 2, h / 2 + 1, 38, "#ffcb3d", w - 16);
  });
  const sign = group(front, 0, 3.78, 0.2);
  box(sign, [5.2, 1.04, 0.16], [0, 0, 0], ink);
  plane(sign, 5, 1, [0, 0, 0.09], lit(signMap));
  // Four sets of bulbs that take turns
  const bulbs = [0, 1, 2, 3].map(() => group(sign, 0, 0, 0));
  const bulbOn = glow("#fff3b0");
  const bulbOff = glow("#c98a2b");
  for (let i = 0; i <= 16; i++) for (const y of [0.52, -0.52]) box(bulbs[(i * 2 + (y > 0 ? 0 : 1)) % 4], [0.08, 0.08, 0.08], [-2.56 + i * 0.32, y, 0.1], bulbOn);
  // Awning: a slope of cloth and a scalloped edge
  const cloth = lambert(texture(64, 32, stripes), { side: THREE.DoubleSide });
  const awning = plane(front, W * 2 + 0.3, 1.25, [0, 2.86, 0.58], cloth, [11, 1]);
  awning.rotation.x = -1.03;
  awning.castShadow = true;
  const edge = lambert(
    texture(64, 16, (c, w, h) => {
      stripes(c, w, h);
      for (const x of [0, 32]) {
        c.clearRect(x, 13, 3, 3);
        c.clearRect(x + 29, 13, 3, 3);
        c.clearRect(x, 11, 1, 5);
        c.clearRect(x + 31, 11, 1, 5);
      }
    }),
    { side: THREE.DoubleSide, alphaTest: 0.5 },
  );
  plane(front, W * 2 + 0.3, 0.3, [0, 2.4, 1.12], edge, [11, 1]).castShadow = true;

  // The door swings on its left edge
  const hinge = group(front, -0.75, 0, -0.1, 0, "door");
  const leaf = redPaint;
  box(hinge, [0.16, 2.5, 0.09], [0.08, 1.25, 0], leaf);
  box(hinge, [0.16, 2.5, 0.09], [1.42, 1.25, 0], leaf);
  box(hinge, [1.2, 0.2, 0.09], [0.75, 2.4, 0], leaf);
  box(hinge, [1.2, 0.8, 0.09], [0.75, 0.4, 0], leaf);
  box(hinge, [0.9, 0.5, 0.12], [0.75, 0.4, 0], redPaint);
  const pane = plane(hinge, 1.2, 1.5, [0.75, 1.55, 0], new THREE.MeshBasicMaterial({ color: "#aee6ff", transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
  pane.receiveShadow = false;
  for (const z of [0.09, -0.09]) box(hinge, [0.06, 0.34, 0.06], [1.42, 1.12, z], glow("#ffd45e"));
  const board = group(hinge, 0.75, 1.62, 0.07);
  box(board, [1.1, 0.46, 0.05], [0, 0, 0], ink);
  const openMap = texture(66, 28, (c, w, h) => {
    c.fillStyle = "#fff8e6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d62f45";
    c.lineWidth = 2;
    c.strokeRect(2, 2, w - 4, h - 4);
    text(c, signs.open, w / 2, h / 2 + 1, 24, "#d62f45", w - 10);
  });
  const openMat = lit(openMap);
  plane(board, 1.04, 0.42, [0, 0, 0.03], openMat);
  box(board, [0.02, 0.3, 0.02], [-0.4, 0.36, 0], ink);
  box(board, [0.02, 0.3, 0.02], [0.4, 0.36, 0], ink);
  box(front, [1.7, 0.1, 0.5], [0, 0.0, 0.2], kerb);

  // Pavement life
  const cat = makeCat(solid);
  cat.root.userData.target = "cat";
  const traffic = makeTraffic(solid);
  street.add(cat.root, traffic.root);
  const crate = (parent: THREE.Object3D, x: number, y: number, z: number, fruit: string, shade: string, turn = 0) => {
    const g = group(parent, x, y, z, turn);
    box(g, [0.8, 0.34, 0.5], [0, 0.17, 0], wood, 1);
    const ball = new THREE.IcosahedronGeometry(0.095, 0);
    const a = plain(fruit);
    const b = plain(shade);
    const r = dice(Math.round((x + 9) * 100));
    for (let i = 0; i < 15; i++) {
      const m = new THREE.Mesh(ball, i % 3 ? a : b);
      m.position.set(-0.3 + (i % 5) * 0.15, 0.36 + r() * 0.06, -0.15 + Math.floor(i / 5) * 0.15);
      m.rotation.set(r() * 3, r() * 3, 0);
      m.castShadow = true;
      g.add(m);
    }
  };
  const stand = group(street, -3.4, 0, 0.75);
  box(stand, [1.9, 0.4, 0.7], [0, 0.2, 0], darkWood, 1);
  crate(stand, -0.45, 0.4, 0, "#ff9330", "#ffb04d");
  crate(stand, 0.45, 0.4, 0, "#d8293f", "#f0563f");
  crate(street, 2.35, 0, 0.75, "#7cbf3a", "#a6d95a", 0.12);
  const leafy = paint(48, 48, plant);
  const leafyShape = voxels(leafy, 1.15, 0.12);
  const potted = (parent: THREE.Object3D, x: number, z: number, scale = 1) => {
    for (const t of [0, Math.PI / 2]) figure(parent, leafyShape, [x, 0, z], t + 0.4).scale.setScalar(scale);
  };
  potted(street, 1.35, 0.55);
  potted(street, 4.85, 0.7, 1.25);
  // Chalkboard
  const chalk = group(street, 3.55, 0, 1.5, -0.3);
  const boardMap = texture(40, 56, (c, w, h) => {
    c.fillStyle = "#8c4f27";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#24332c";
    c.fillRect(3, 3, w - 6, h - 8);
    speckle(c, w - 6, h - 8, ["#2d3f36"], 120, 4);
    text(c, "RAG", w / 2, 13, 14, "#ffffff", 30);
    text(c, "IAM", w / 2, 26, 14, "#ffcb3d", 30);
    text(c, "API", w / 2, 39, 14, "#8fe3ff", 30);
  });
  const easel = box(chalk, [0.72, 1.02, 0.05], [0, 0.5, 0], [wood, wood, wood, wood, lambert(boardMap), wood]);
  easel.rotation.x = -0.16;
  box(chalk, [0.66, 0.95, 0.04], [0, 0.46, -0.24], wood, 1).rotation.x = 0.2;
  // Lamp and palms
  const lamp = group(street, 6.6, 0, 2.4);
  box(lamp, [0.12, 3.3, 0.12], [0, 1.65, 0], ink);
  box(lamp, [0.3, 0.3, 0.3], [0, 0.15, 0], ink);
  box(lamp, [0.42, 0.5, 0.42], [0, 3.5, 0], glow("#ffeaa0"));
  box(lamp, [0.56, 0.1, 0.56], [0, 3.8, 0], ink);
  const frond = [plain("#2f8f46"), plain("#46ad4f"), plain("#1f7238")];
  const palm = (x: number, z: number, tall: number) => {
    const g = group(street, x, 0, z);
    const trunk = [plain("#8a5733"), plain("#70432a")];
    for (let i = 0; i < tall * 5; i++) box(g, [0.26 - i * 0.004, 0.2, 0.26 - i * 0.004], [Math.sin(i * 0.12) * 0.25, 0.1 + i * 0.2, 0], trunk[i % 2]);
    const topX = Math.sin(tall * 5 * 0.12) * 0.25;
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      for (let j = 0; j < 7; j++) {
        const m = box(g, [0.34, 0.07, 0.34 - j * 0.03], [topX + Math.cos(a) * j * 0.27, tall + 0.16 * j - 0.055 * j * j, Math.sin(a) * j * 0.27], frond[(k + j) % 3]);
        m.rotation.y = -a;
      }
    }
    return g;
  };
  const palms = [palm(-6.7, 1.9, 3.5), palm(8.9, 1.5, 3.1)];

  // ---------------------------------------------------------------- inside
  const room = new THREE.Group();
  scene.add(room);
  const D = 8;
  plane(room, W * 2, D, [0, 0.005, -D / 2 - 0.1], lambert(texture(64, 64, checker("#f2e4c4", "#c65a45"))), [W * 2, D]).rotation.x = -Math.PI / 2;
  const inner = lambert(texture(64, 108, shopWall));
  plane(room, W * 2, 3.4, [0, 1.7, -D], inner, [W, 1]);
  plane(room, D, 3.4, [-W + 0.1, 1.7, -D / 2], inner, [D / 2, 1]).rotation.y = Math.PI / 2;
  plane(room, D, 3.4, [W - 0.1, 1.7, -D / 2], inner, [D / 2, 1]).rotation.y = -Math.PI / 2;
  box(room, [W * 2, 0.12, D], [0, 3.46, -D / 2 - 0.1], [cream, cream, cream, wood, cream, cream], 2);
  box(room, [W * 2, 0.62, 0.14], [0, 3.8, -D], wall, 2);
  for (let i = 0; i < 4; i++) box(room, [W * 2 - 0.2, 0.18, 0.16], [0, 3.32, -1 - i * 2], darkWood, 2);
  // Back of the front wall
  for (const s of [-1, 1]) {
    plane(room, 0.55, 3.4, [s * 1.075, 1.7, -0.21], inner, [0.3, 1]).rotation.y = Math.PI;
    plane(room, 0.6, 3.4, [s * 4.8, 1.7, -0.21], inner, [0.3, 1]).rotation.y = Math.PI;
  }
  // Hanging lamps
  const shade = plain("#d8293f");
  const bulb = wired(new THREE.MeshBasicMaterial({ color: "#fff0b0" }));
  for (const [x, z] of [[-2.4, -2.6], [2.4, -2.6], [0, -5.4]]) {
    box(room, [0.03, 0.5, 0.03], [x, 3.1, z], ink);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 0.26, 8, 1, true), new THREE.MeshLambertMaterial({ color: "#d8293f", side: THREE.DoubleSide }));
    cone.position.set(x, 2.8, z);
    room.add(cone);
    box(room, [0.16, 0.12, 0.16], [x, 2.7, z], bulb).castShadow = false;
    box(room, [0.2, 0.05, 0.2], [x, 2.95, z], shade).castShadow = false;
  }
  // Bunting
  const flags = ["#d8293f", "#ffcb3d", "#2aa79b", "#2f5fe0", "#fff3d6"].map((color) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  const flag = new THREE.Shape([new THREE.Vector2(-0.13, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0, -0.26)]);
  const flagShape = new THREE.ShapeGeometry(flag);
  for (const z of [-1.7, -4.6]) {
    for (let i = 0; i < 30; i++) {
      const u = (i / 29) * 2 - 1;
      const m = new THREE.Mesh(flagShape, flags[i % 5]);
      m.position.set(u * 4.9, 2.72 + u * u * 0.42, z);
      room.add(m);
    }
  }
  // Door mat
  plane(room, 1.7, 0.9, [0, 0.012, -0.9], lambert(texture(56, 30, (c, w, h) => {
    c.fillStyle = "#7a4a2a";
    c.fillRect(0, 0, w, h);
    speckle(c, w, h, ["#8c5832", "#633a1f"], 500, 14);
    c.fillStyle = "#ffcb3d";
    c.fillRect(2, 2, w - 4, 1);
    c.fillRect(2, h - 3, w - 4, 1);
    text(c, "HELLO", w / 2, h / 2 + 1, 20, "#ffe9b0", w - 8);
  }))).rotation.x = -Math.PI / 2;

  // Vending machine, on the left
  const machine = group(room, -4.05, 0, -4.3, 1.12, "machine");
  const steel = plain("#c5cbd9");
  const chrome = plain("#eef2fa");
  const shell = lambert(texture(24, 60, enamel("#2656d6")));
  const deep = lambert(texture(24, 60, enamel("#1b3a9c")));
  const edgeZ = 0.4;
  // The body is a box that is open where the window and the tray are
  box(machine, [1.5, 2.2, 0.5], [0, 1.18, -0.15], shell);
  box(machine, [0.1, 2.2, 0.3], [-0.7, 1.18, 0.25], shell);
  box(machine, [0.41, 2.2, 0.3], [0.545, 1.18, 0.25], shell);
  box(machine, [0.99, 0.34, 0.3], [-0.155, 2.11, 0.25], shell);
  box(machine, [0.99, 0.13, 0.3], [-0.155, 0.545, 0.25], shell);
  box(machine, [0.99, 0.13, 0.3], [-0.155, 0.145, 0.25], shell);
  box(machine, [1.44, 0.08, 0.7], [0, 0.04, 0], ink);
  box(machine, [1.56, 0.07, 0.86], [0, 2.31, 0], deep);
  for (const x of [-0.745, 0.745]) box(machine, [0.03, 2.2, 0.03], [x, 1.18, edgeZ], chrome);
  for (const y of [0.095, 2.265]) box(machine, [1.5, 0.03, 0.03], [0, y, edgeZ], chrome);
  // Window: a steel frame, a warm back wall and a light tube on both sides
  const cx = CORNER.x + 2 * COL;
  for (const x of [CORNER.x - 0.005, CORNER.x + 4 * COL + 0.005]) {
    box(machine, [0.035, 1.35, 0.035], [x, 1.265, edgeZ], chrome);
    box(machine, [0.02, 1.28, 0.02], [x + (x < cx ? 0.03 : -0.03), 1.265, 0.34], glow("#fff9dc")).castShadow = false;
  }
  for (const y of [0.6, 1.93]) box(machine, [1.02, 0.035, 0.035], [cx, y, edgeZ], chrome);
  plane(machine, 0.99, 1.33, [cx, 1.265, 0.106], lit(texture(40, 54, (c, w, h) => {
    ["#fff4d2", "#ffedc0", "#ffe5ae", "#fbd998"].forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect(0, Math.floor((i * h) / 4), w, Math.ceil(h / 4));
    });
    c.fillStyle = "#e9bf74";
    for (let x = 0; x < w; x += 10) c.fillRect(x, 0, 1, h);
  })));
  const slots = new Map<string, THREE.Mesh>();
  snacks.forEach((p, i) => {
    const x = CORNER.x + ((i % 4) + 0.5) * COL;
    const y = CORNER.y - (Math.floor(i / 4) + 1) * ROW + 0.012;
    const g = voxels(paint(16, 20, (c) => drawPack(c, p.pack)), 0.2, 0.05);
    figure(machine, g, [x, y, 0.16]);
    const m = figure(machine, g, [x, y, 0.27]);
    m.userData.target = `snack:${p.code}`;
    slots.set(p.code, m);
    // Price tag with the code
    plane(machine, 0.12, 0.05, [x, y - 0.024, 0.397], lit(texture(36, 15, (cc, w, h) => {
      cc.fillStyle = "#b9791d";
      cc.fillRect(0, 0, w, h);
      cc.fillStyle = "#ffd45e";
      cc.fillRect(0, 0, w, h - 1);
      text(cc, p.code, w / 2, h / 2 + 1, 15, INK, w);
    })));
  });
  for (let i = 1; i <= 5; i++) {
    box(machine, [0.98, 0.012, 0.28], [cx, CORNER.y - i * ROW + 0.004, 0.25], steel);
    box(machine, [0.98, 0.055, 0.012], [cx, CORNER.y - i * ROW - 0.012, 0.388], steel);
  }
  plane(machine, 0.98, 1.31, [cx, 1.265, 0.402], new THREE.MeshBasicMaterial({
    map: texture(48, 64, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = "#ffffff26";
      for (let y = 0; y < h; y++) {
        c.fillRect(42 - Math.floor(y / 2), y, 5, 1);
        c.fillRect(50 - Math.floor(y / 2), y, 2, 1);
      }
    }),
    transparent: true,
    depthWrite: false,
  })).raycast = () => {};
  // Lit sign
  box(machine, [1.36, 0.29, 0.05], [0, 2.105, 0.415], ink);
  plane(machine, 1.32, 0.25, [0, 2.105, 0.442], lit(texture(158, 30, (c, w, h) => {
    c.fillStyle = "#d8293f";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ee4a4f";
    c.fillRect(0, 0, w, 9);
    c.fillStyle = "#b01e35";
    c.fillRect(0, h - 6, w, 6);
    for (let x = 4; x < w; x += 10) for (const y of [2, h - 4]) {
      c.fillStyle = (x / 10) % 2 < 1 ? "#fff3b0" : "#ffcb3d";
      c.fillRect(x, y, 2, 2);
    }
    text(c, signs.snacks, w / 2 + 1, h / 2 + 2, 30, "#7a1424", w - 40);
    text(c, signs.snacks, w / 2, h / 2 + 1, 30, "#fff8e6", w - 40);
    for (const x of [14, w - 24]) {
      c.fillStyle = "#ffcb3d";
      c.fillRect(x + 4, 9, 2, 12);
      c.fillRect(x - 1, 13, 12, 3);
      c.fillRect(x + 1, 11, 8, 7);
    }
  })));
  // Right side: a screen, real buttons, a coin slot and a card reader
  const px = 0.545;
  box(machine, [0.33, 1.28, 0.03], [px, 1.26, 0.405], deep);
  box(machine, [0.27, 0.15, 0.03], [px, 1.79, 0.42], ink);
  plane(machine, 0.24, 0.12, [px, 1.79, 0.437], lit(texture(44, 22, (c, w, h) => {
    c.fillStyle = "#0c2a1c";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#103a27";
    for (let y = 1; y < h; y += 2) c.fillRect(0, y, w, 1);
    text(c, "CODE?", w / 2, h / 2 + 1, 15, "#6dffb0", w);
  })));
  ["A", "1", "B", "2", "C", "3", "D", "4", "E", "OK"].forEach((k, i) => {
    const [x, y] = [px - 0.058 + (i % 2) * 0.116, 1.635 - Math.floor(i / 2) * 0.092];
    const ok = k === "OK";
    box(machine, [0.098, 0.074, 0.03], [x, y, 0.43], plain(ok ? "#1aa67d" : "#e8dcc0"));
    plane(machine, 0.09, 0.066, [x, y, 0.4465], lit(texture(18, 14, (c, w, h) => {
      c.fillStyle = ok ? "#43d17c" : "#fffaf0";
      c.fillRect(0, 0, w, h);
      text(c, k, w / 2, h / 2 + 1, 15, INK, w - 2);
    })));
  });
  box(machine, [0.1, 0.13, 0.02], [px - 0.07, 1.09, 0.425], steel);
  box(machine, [0.014, 0.08, 0.02], [px - 0.07, 1.1, 0.432], ink);
  box(machine, [0.1, 0.13, 0.03], [px + 0.07, 1.09, 0.425], ink);
  box(machine, [0.07, 0.02, 0.02], [px + 0.07, 1.12, 0.437], glow("#43d17c"));
  box(machine, [0.22, 0.13, 0.02], [px, 0.86, 0.425], steel);
  box(machine, [0.18, 0.08, 0.02], [px, 0.86, 0.431], ink);
  // Tray with a flap that is half open
  plane(machine, 0.99, 0.28, [cx, 0.345, 0.106], glow("#171029"));
  box(machine, [0.98, 0.02, 0.29], [cx, 0.212, 0.25], steel);
  for (const y of [0.2, 0.485]) box(machine, [1.02, 0.03, 0.035], [cx, y, edgeZ], chrome);
  // Art: stripes all around the sides, and a giant can
  for (const s of [-1, 1]) {
    plane(machine, 0.78, 2.1, [s * 0.752, 1.18, 0], lambert(texture(52, 140, (c, w, h) => {
      enamel("#2656d6")(c, w, h);
      ["#fff3d6", "#ffcb3d", "#ff8a3d", "#d8293f"].forEach((color, i) => {
        c.fillStyle = color;
        for (let x = 0; x < w; x++) c.fillRect(x, 88 + i * 9 - Math.floor(x / 2), 1, 9);
      });
      c.imageSmoothingEnabled = false;
      c.drawImage(paint(16, 20, (t) => drawPack(t, { shape: "can", icon: "bolt", color: "#d8293f" })), w / 2 - 20, 18, 40, 50);
    }))).rotation.y = (s * Math.PI) / 2;
  }

  // Shelves at the back
  const shelves = group(room, 0.15, 0, -7.7, 0, "shelf");
  box(shelves, [3.5, 2.35, 0.05], [0, 1.18, -0.24], darkWood, 2);
  for (const x of [-1.75, 1.75]) box(shelves, [0.08, 2.35, 0.55], [x, 1.18, 0], darkWood, 2);
  for (let l = 0; l < 4; l++) box(shelves, [3.42, 0.06, 0.52], [0, 0.22 + l * 0.68, 0], wood, 2);
  const tagMap = texture(32, 8, (c, w, h) => {
    c.fillStyle = "#fff8e6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d8293f";
    c.fillRect(2, 2, 9, 4);
    c.fillStyle = INK;
    c.fillRect(14, 3, 14, 1);
    c.fillRect(14, 5, 9, 1);
  });
  projects.forEach((p, i) => {
    // Four kinds side by side, or three kinds with an extra pack each on a shelf that is not full
    const level = 2 - Math.floor(i / 4);
    const kinds = Math.min(4, projects.length - Math.floor(i / 4) * 4);
    const each = kinds === 4 ? 2 : 3;
    const step = 3 / (kinds * each - 1);
    const left = -1.5 + (i % 4) * each * step;
    const g = packShape(p.code, 0.5);
    for (let k = 0; k < each; k++) {
      const m = figure(shelves, g, [left + k * step, 0.25 + level * 0.68, 0.08], (k - 0.5) * 0.06);
      m.userData.target = `product:${p.code}`;
    }
    plane(shelves, 0.32, 0.07, [left + ((each - 1) * step) / 2, 0.22 + level * 0.68, 0.265], lambert(tagMap));
  });
  for (const [x, w] of [[-1.1, 0.7], [-0.2, 0.55], [0.9, 0.9]]) box(shelves, [w, 0.34, 0.4], [x, 2.46, 0], lambert(texture(32, 16, (c, cw, ch) => {
    c.fillStyle = "#c8955a";
    c.fillRect(0, 0, cw, ch);
    speckle(c, cw, ch, ["#b9854c", "#d6a56c"], 90, 6);
    c.fillStyle = "#e8d3a0";
    c.fillRect(cw / 2 - 2, 0, 4, ch);
    c.fillStyle = "#7a5228";
    c.fillRect(3, ch - 6, 6, 3);
  })));

  // Model card, framed on the back wall
  const label = group(room, -3.25, 1.72, -7.9, 0, "label");
  box(label, [1.66, 2.1, 0.08], [0, 0, 0], darkWood, 1);
  plane(label, 1.5, 1.94, [0, 0, 0.05], wired(lit(texture(120, 156, (c, w, h) => {
    c.fillStyle = "#fffdf5";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffcb3d";
    c.fillRect(0, 0, w, 36);
    text(c, signs.model, w / 2, 19, 26, INK, w - 10);
    let y = 44;
    for (const [color, bars] of [["#2f5fe0", 4], ["#1aa67d", 5]] as const) {
      c.fillStyle = color;
      c.fillRect(8, y, 40, 5);
      y += 9;
      for (let i = 0; i < bars; i++, y += 7) {
        c.fillStyle = "#d9d2c2";
        c.fillRect(8, y, w - 16, 4);
        c.fillStyle = "#8b84a3";
        c.fillRect(8, y, 40 + ((i * 37) % 56), 4);
      }
      y += 4;
    }
    c.fillStyle = "#d8293f";
    c.fillRect(0, h - 24, w, 24);
    c.fillStyle = "#ffffff";
    c.fillRect(8, h - 17, 70, 3);
    c.fillRect(8, h - 11, 52, 3);
  }), { color: "#f2ead8" })));
  box(label, [0.7, 0.07, 0.12], [0, 1.2, 0.2], wired(new THREE.MeshBasicMaterial({ color: "#ffcb3d" })));

  // Checkout, on the right
  const till = group(room, 3.05, 0, -4.3, 0, "checkout");
  box(till, [3, 0.95, 0.75], [0, 0.475, 0], wood, 2);
  box(till, [2.8, 0.55, 0.03], [0, 0.46, 0.38], lambert(texture(96, 20, (c, w, h) => {
    metal("#1f8f86")(c, w, h);
    c.fillStyle = "#ffcb3d";
    for (let x = 6; x < w - 4; x += 12) c.fillRect(x, 8, 6, 4);
  })));
  box(till, [3.1, 0.06, 0.88], [0, 0.98, 0], darkWood, 2);
  const beltMap = texture(16, 16, (c, w, h) => {
    c.fillStyle = "#3a3357";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#575075";
    c.fillRect(0, 0, 2, h);
    speckle(c, w, h, ["#454065", "#2e2848"], 30, 3);
  });
  plane(till, 1.5, 0.55, [-0.65, 1.015, 0.05], lambert(beltMap), [8, 3]).rotation.x = -Math.PI / 2;
  const register = group(till, 0.95, 1.01, 0, -0.15);
  box(register, [0.62, 0.2, 0.48], [0, 0.1, 0], plain("#d5dbe8"));
  plane(register, 0.36, 0.26, [0, 0.21, 0.06], lit(texture(18, 13, (c, w, h) => {
    c.fillStyle = "#a3abc0";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i === 11 ? "#43d17c" : i === 10 ? "#d8293f" : "#fff8e6";
      c.fillRect(1 + (i % 4) * 4, 1 + Math.floor(i / 4) * 4, 3, 3);
    }
  }))).rotation.x = -Math.PI / 2;
  box(register, [0.44, 0.3, 0.05], [0, 0.42, -0.16], ink).rotation.x = -0.15;
  plane(register, 0.38, 0.24, [0, 0.42, -0.128], glow("#6dffb0")).rotation.x = -0.15;
  const printer = group(till, 0.42, 1.01, 0.1);
  box(printer, [0.28, 0.2, 0.3], [0, 0.1, 0], ink);
  const paper = plane(printer, 0.2, 0.42, [0, 0.38, 0.02], new THREE.MeshBasicMaterial({
    map: texture(20, 42, (c, w, h) => {
      c.fillStyle = "#fffdf5";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#6a6385";
      for (let y = 4; y < h - 3; y += 4) c.fillRect(2, y, 9 + ((y * 7) % 7), 1);
    }),
    side: THREE.DoubleSide,
  }));
  paper.rotation.x = -0.2;
  const cashier = makeCashier(solid);
  cashier.root.userData.target = "checkout";
  room.add(cashier.root);
  const hanging = group(till, 0, 2.7, -0.2);
  box(hanging, [2.1, 0.46, 0.08], [0, 0, 0], ink);
  plane(hanging, 2, 0.4, [0, 0, 0.05], wired(lit(texture(120, 24, (c, w, h) => {
    c.fillStyle = "#1aa67d";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#7fe6c6";
    c.fillRect(0, 0, w, 1);
    text(c, signs.checkout, w / 2, h / 2 + 1, 24, "#fff8e6", w - 8);
  }))));
  for (const x of [-0.8, 0.8]) box(hanging, [0.03, 0.6, 0.03], [x, 0.5, 0], ink);
  const belt = group(till, 0, 0, 0);

  // Fridge, crates and plants fill the corners
  const fridge = group(room, 4.75, 0, -6.7, -Math.PI / 2);
  box(fridge, [1.5, 2.2, 0.6], [0, 1.1, 0], lambert(texture(48, 64, metal("#e6ecf5"))));
  plane(fridge, 1.3, 1.7, [0, 1.2, 0.31], glow("#9fe0ff"));
  for (let l = 0; l < 3; l++) {
    box(fridge, [1.3, 0.03, 0.1], [0, 0.4 + l * 0.55, 0.36], steel);
    for (let k = 0; k < 4; k++) figure(fridge, packShape(k % 2 ? "P5" : "P8", 0.42), [-0.48 + k * 0.32, 0.42 + l * 0.55, 0.38]);
  }
  potted(room, -4.5, -6.9, 1.3);
  potted(room, 4.62, -0.6);
  crate(room, -4.4, 0, -1.1, "#ff9330", "#ffb04d", Math.PI / 2);
  crate(room, -4.4, 0.36, -1.1, "#ffd83d", "#ffe98a", Math.PI / 2);
  crate(room, 3.3, 0, -1.1, "#d8293f", "#f0563f", -0.1);

  const photos = makePhotos(room, photoFiles, darkWood, (c, x, y, max) => text(c, signs.soon, x, y, 18, "#ffcb3d", max));

  // The light switch, on the left wall. It is big, because nobody should touch it.
  const plate = group(room, SWITCH.x, SWITCH.y, SWITCH.z, Math.PI / 2, "switch");
  box(plate, [0.4, 0.54, 0.05], [0, 0, 0.02], ink);
  plane(plate, 0.37, 0.51, [0, 0, 0.047], lambert(texture(37, 51, (c, w, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      c.fillStyle = (x + y) % 12 < 6 ? "#ffcb3d" : INK;
      c.fillRect(x, y, 1, 1);
    }
    c.fillStyle = "#fff8e6";
    c.fillRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#d9cdb0";
    c.fillRect(5, h - 7, w - 10, 2);
  })));
  box(plate, [0.12, 0.25, 0.03], [0, -0.03, 0.05], ink);
  const lever = group(plate, 0, -0.03, 0.06);
  box(lever, [0.08, 0.07, 0.15], [0, 0, 0.05], plain("#d8293f"));
  const lampOn = glow("#43d17c");
  const lampOff = glow("#ff4a3d");
  const signal = box(plate, [0.06, 0.04, 0.03], [0, 0.16, 0.05], lampOn);
  signal.castShadow = false;

  // ---------------------------------------------------------------- light
  const daylight = new THREE.HemisphereLight("#e4f3ff", "#a08a7a", light ? 2.1 : 1.7);
  scene.add(daylight);
  const sun = new THREE.DirectionalLight("#fff0cf", 2.6);
  sun.position.set(-7, 11, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -7, near: 1, far: 40 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const inside = new THREE.SpotLight("#ffe2ae", light ? 80 : 60, 14, 1.35, 0.7, 1.6);
  inside.position.set(0, 3.25, -3.6);
  inside.target.position.set(0, 0, -4.4);
  inside.castShadow = true;
  inside.shadow.mapSize.setScalar(light ? 512 : 1024);
  inside.shadow.bias = -0.002;
  inside.shadow.normalBias = 0.03;
  scene.add(inside, inside.target);
  const bulbsInside: THREE.Light[] = [inside];
  for (const [x, y, z, color, power] of [
    [-3.1, 1.7, -3.9, "#ffd690", 3.5],
    [-3.2, 2.7, -6.9, "#ffd070", 5],
    [0.2, 2.6, -6.3, "#ffdca0", 7],
    [3.9, 1.4, -6.7, "#8fdcff", 3],
    [3, 2.3, -3.2, "#ffe0b0", 5],
  ] as const) {
    if (light) break; // too much work for a phone
    const p = new THREE.PointLight(color, power, 7, 1.7);
    p.position.set(x, y, z);
    scene.add(p);
    // The vending machine and the fridge have their own plug
    if (y > 2) bulbsInside.push(p);
  }
  const lamps = [daylight, sun, ...bulbsInside].map((l) => ({ l, full: l.intensity, dark: l === daylight ? 0.09 : l === sun ? 0.07 : 0 }));
  const [day, night] = [daylight.color.clone(), new THREE.Color("#7f95ff")];
  /** 1 is a shop that is open, 0 is a shop where somebody touched the switch. */
  function setLight(k: number) {
    for (const { l, full, dark } of lamps) l.intensity = full * (dark + (1 - dark) * k);
    daylight.color.lerpColors(night, day, k);
    for (const { mat, color } of powered) mat.color.copy(color).multiplyScalar(0.06 + 0.94 * k);
    photos.light(0.06 + 0.94 * k);
  }
  function setLever(on: boolean) {
    lever.rotation.x = on ? -0.55 : 0.55;
    signal.material = on ? lampOn : lampOff;
  }
  setLever(true);

  // Everything that stands still becomes a few big meshes
  const moving = new Set<THREE.Object3D>([hinge, board, sign, ...bulbs, cat.root, traffic.root, cashier.root, ...palms, belt, paper, lever, signal]);
  for (const part of [...palms, ...bulbs, board, hinge, sign, machine, shelves, label, till, plate, street, front, room]) bake(part, moving);

  return { hinge, board, machine, slots, belt, beltMap, packShape, solid, bulbs, bulbOn, bulbOff, cat, cashier, traffic, palms, printer, paper, photos, setLight, setLever };
}
