import * as THREE from "three";
import { Blocks } from "./blocks";

/** Everything in the shop that is alive, or drives past it. */

const INK = "#1b1433";

/** How the cashier looks. */
const look = {
  skin: "#dba67e", blush: "#cf9069", nose: "#c98b62", hair: "#2a1a16", shine: "#432c23", beard: "#33211b", mouth: "#8e3f3a",
  frame: "#15121f", shirt: "#fff3d6", apron: "#149a75", seam: "#0e7458", trousers: "#2b3566", shoe: "#d8293f",
};

type Spot = { x: number; z: number; face: number };

const reach = (now: number, goal: number, step: number) => (Math.abs(goal - now) <= step ? goal : now + Math.sign(goal - now) * step);
const around = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** A soft dark spot on the ground. Real shadows of moving things cost too much on a phone. */
function shadow(w: number, d: number) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 10), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.28, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.scale.set(w, d, 1);
  m.raycast = () => {};
  return m;
}

function maker(parent: THREE.Object3D, material: THREE.Material, size: number) {
  return (blocks: Blocks, x = 0, y = 0, z = 0, to = parent) => {
    const m = new THREE.Mesh(blocks.geometry(size), material);
    m.position.set(x * size, y * size, z * size);
    to.add(m);
    return m;
  };
}

export function makeCashier(material: THREE.Material) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(shadow(0.75, 0.6), body);
  const add = maker(body, material, 0.028);

  const leg = () => new Blocks()
    .round(-4, -19, -4, 7, 20, 8, 1, look.trousers)
    .round(-4, -20, -4, 7, 4, 11, 1, look.shoe)
    .box(-4, -20, -4, 7, 1, 11, "#fff8e6")
    .box(-2, -17, 4, 3, 1, 3, "#fff8e6");
  const legs = [add(leg(), -4, 20), add(leg(), 5, 20)];

  const trunk = new Blocks()
    .round(-10, 19, -5, 20, 23, 11, 3, look.shirt)
    .box(-3, 41, -3, 6, 3, 6, look.skin)
    // Collar
    .box(-5, 40, 4, 3, 2, 2, "#ffffff").box(2, 40, 4, 3, 2, 2, "#ffffff")
    // Apron: skirt, bib, straps, seams and a pocket
    .round(-10, 14, -4, 20, 13, 11, 2, look.apron, (x, y, z) => z > 1)
    .box(-7, 26, 6, 14, 11, 1, look.apron)
    .box(-7, 36, 6, 14, 1, 1, look.seam)
    .box(-7, 37, 5, 2, 5, 1, look.apron).box(5, 37, 5, 2, 5, 1, look.apron)
    .box(-10, 26, -5, 20, 1, 12, look.seam)
    .box(-5, 18, 7, 10, 6, 1, look.apron).box(-5, 23, 7, 10, 1, 1, look.seam)
    // Name tag and a pen
    .box(1, 31, 7, 5, 3, 1, "#ffcb3d").box(2, 32, 8, 3, 1, 1, INK)
    .box(-4, 24, 7, 1, 2, 1, "#2f5fe0");
  add(trunk);

  const arm = () => new Blocks()
    .round(-3, -10, -3, 6, 12, 7, 2, look.shirt)
    .box(-3, -10, -3, 6, 1, 7, "#e2d3b0")
    .round(-2, -19, -2, 5, 10, 5, 1, look.skin)
    .round(-3, -22, -2, 6, 5, 6, 1, look.skin);
  const arms = [add(arm(), -12, 39), add(arm(), 12, 39)];

  const head = new THREE.Group();
  head.position.y = 43 * 0.028;
  body.add(head);
  const mid = (x: number) => Math.abs(x + 0.5);
  const face = new Blocks()
    .round(-9, 0, -8, 18, 19, 16, 4, look.skin)
    .round(-11, 7, -2, 2, 5, 3, 0, look.blush).round(9, 7, -2, 2, 5, 3, 0, look.blush)
    .box(-7, 7, 7, 3, 1, 1, look.blush).box(4, 7, 7, 3, 1, 1, look.blush)
    // A full beard with a moustache, and a smile in between
    .round(-10, -1, -4, 20, 12, 13, 5, look.beard, (x, y, z) => y <= (mid(x) > 8 ? (z > 4 ? 6 : 9) : mid(x) > 6 ? 4 : 2) && z > -4 + y / 3)
    .box(-5, 6, 7, 10, 1, 2, look.beard).box(-6, 3, 7, 2, 3, 2, look.beard).box(4, 3, 7, 2, 3, 2, look.beard)
    .box(-4, 3, 7, 8, 3, 2, look.beard).box(-4, 5, 8, 8, 1, 1, look.mouth).box(-3, 4, 8, 6, 1, 1, look.mouth).box(-3, 5, 8, 6, 1, 1, "#ffffff")
    // Nose
    .box(-1, 8, 7, 2, 4, 2, look.nose).box(-2, 7, 7, 4, 2, 2, look.nose)
    // Hair: short at the sides, longer and brushed up on top
    .round(-10, 5, -9, 20, 15, 13, 4, look.shine, (x, y, z) => y > (z < -5 ? 4 : z < 0 ? 9 : 14))
    .round(-10, 15, -9, 20, 6, 17, 4, look.hair, (x, y, z) => y > 16 || z < 5)
    .round(-9, 18, -4, 18, 5, 13, 3, look.hair)
    .round(-8, 21, 0, 13, 4, 9, 2, look.hair)
    .round(-7, 23, 2, 8, 3, 7, 1, look.hair);
  // A few lighter strands
  for (const [x, y, w] of [[-7, 21, 5], [0, 20, 6], [-5, 24, 4], [-2, 22, 5], [3, 18, 4], [-8, 18, 4]]) face.box(x, y, 8, w, 1, 1, look.shine);
  for (const s of [-1, 1]) {
    const at = (x: number, w: number) => (s < 0 ? x : -x - w);
    face
      .box(at(-7, 4), 10, 7, 4, 3, 1, "#ffffff").box(at(-6, 2), 10, 7, 2, 3, 1, "#3a2218").box(s < 0 ? -6 : 4, 12, 7, 1, 1, 1, "#ffffff")
      .box(at(-8, 6), 16, 7, 6, 1, 2, look.hair)
      // Glasses: two frames, and the arms that go over the ears
      .box(at(-9, 8), 14, 8, 8, 1, 1, look.frame).box(at(-9, 8), 8, 8, 8, 1, 1, look.frame)
      .box(at(-9, 1), 8, 8, 1, 7, 1, look.frame).box(at(-2, 1), 8, 8, 1, 7, 1, look.frame)
      .box(at(-11, 1), 12, -1, 1, 1, 9, look.frame).box(at(-11, 2), 12, 8, 2, 1, 1, look.frame);
  }
  face.box(-1, 12, 8, 2, 1, 1, look.frame);
  add(face, 0, 0, 0, head);
  const lids = add(new Blocks().box(-7, 10, 0, 4, 3, 1, look.blush).box(3, 10, 0, 4, 3, 1, look.blush), 0, 0, 7.25, head);
  lids.visible = false;
  // Lenses catch a little light
  const lens = new THREE.MeshBasicMaterial({ color: "#d8f3ff", transparent: true, opacity: 0.16, depthWrite: false });
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6 * 0.028, 5 * 0.028), lens);
    m.position.set(s * 5 * 0.028, 11.5 * 0.028, 8.6 * 0.028);
    m.raycast = () => {};
    head.add(m);
  }

  // What pops up over his head when he has had enough
  const steam = add(new Blocks()
    .box(-7, 1, 0, 5, 2, 2, "#ff3b30").box(-3, 1, 0, 2, 6, 2, "#ff3b30")
    .box(2, 1, 0, 5, 2, 2, "#ff3b30").box(1, 1, 0, 2, 6, 2, "#ff3b30")
    .box(-7, -3, 0, 5, 2, 2, "#ff3b30").box(-3, -7, 0, 2, 6, 2, "#ff3b30")
    .box(2, -3, 0, 5, 2, 2, "#ff3b30").box(1, -7, 0, 2, 6, 2, "#ff3b30"), 14, 28, 6, head);
  const frown = add(new Blocks()
    .box(-8, 17, 9, 2, 1, 1, look.hair).box(-6, 16, 9, 2, 1, 1, look.hair).box(-4, 15, 9, 3, 1, 1, look.hair)
    .box(6, 17, 9, 2, 1, 1, look.hair).box(4, 16, 9, 2, 1, 1, look.hair).box(1, 15, 9, 3, 1, 1, look.hair)
    .box(-3, 4, 9, 6, 2, 1, "#3a1512").box(-2, 5, 10, 4, 1, 1, "#ffffff"), 0, 0, 0, head);
  steam.visible = frown.visible = false;

  const home: Spot = { x: 2.85, z: -5.02, face: 0 };
  root.position.set(home.x, 0, home.z);
  let spot = home;
  let route: Spot[] = [];
  let run = false;
  let rest = 5;
  let waving = 0;
  let pressing = 0;
  let raging = 0;
  let arrive: (() => void) | null = null;
  let stride = 0;
  let walk = 0;

  return {
    root,
    walking: () => route.length > 0,
    wave: () => void (waving = 1.7),
    /** Reaches out to the wall in front of him. */
    press: () => void (pressing = 0.7),
    rage: () => void (raging = 2.6),
    turn: (face: number) => void (spot = { ...spot, face }),
    /** Stands there at once, for visitors who do not want movement. */
    put(to: Spot, angry = false) {
      root.position.set(to.x, 0, to.z);
      root.rotation.y = to.face;
      steam.visible = frown.visible = angry;
    },
    /** Walks there, around the end of the counter and the vending machine if they are in the way. */
    send(to: Spot, hurry: boolean, then: (() => void) | null = null) {
      const { x, z } = root.position;
      const counter = z > -4.9 !== to.z > -4.9 && (x > 0.9 || to.x > 0.9);
      const corner = (s: { x: number; z: number }) => s.x < -2.6 && s.z > -3.4;
      const machine = corner({ x, z }) !== corner(to);
      const turns: Spot[] = [];
      if (counter) turns.push({ x: 0.75, z: -5.35, face: 0 });
      if (machine) turns.push({ x: -1.9, z: -3.1, face: 0 });
      if (corner({ x, z })) turns.reverse();
      route = [...turns, to];
      run = hurry;
      arrive = then;
    },
    home,
    /** `stroll` picks where to go next when there is nothing to do. */
    update(dt: number, time: number, eye: THREE.Vector3, stroll: () => Spot | null) {
      const at = root.position;
      const next = route[0];
      let face = 0;
      if (next) {
        const [dx, dz] = [next.x - at.x, next.z - at.z];
        const far = Math.hypot(dx, dz);
        const step = (run ? 3.4 : 1.15) * dt;
        face = Math.atan2(dx, dz);
        if (far <= step) {
          at.set(next.x, 0, next.z);
          route.shift();
          if (!route.length) {
            rest = 4 + Math.random() * 4;
            const then = arrive;
            arrive = null;
            then?.();
          }
        } else if (Math.abs(around(face - root.rotation.y)) < 1) at.set(at.x + (dx / far) * step, 0, at.z + (dz / far) * step);
        spot = next;
      } else {
        face = spot.face;
        rest -= dt;
        if (rest < 0) {
          rest = 6;
          const to = stroll();
          if (to) this.send(to, false);
        }
      }
      root.rotation.y += around(face - root.rotation.y) * (1 - Math.exp(-dt * 9));

      walk = reach(walk, next ? 1 : 0, dt * 5);
      stride += dt * (run ? 15 : 7.6);
      const swing = Math.sin(stride) * walk * (run ? 0.85 : 0.55);
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      arms[0].rotation.x = -swing * 0.8;
      arms[1].rotation.x = swing * 0.8;
      arms[0].rotation.z = -0.06 - Math.sin(time * 1.7) * 0.015;
      arms[1].rotation.z = 0.06 + Math.sin(time * 1.7) * 0.015;
      body.position.y = Math.abs(Math.cos(stride)) * 0.03 * walk + Math.sin(time * 1.7) * 0.004;
      if (waving > 0) {
        waving -= dt;
        const up = Math.min(1, waving * 4, (1.7 - waving) * 4);
        arms[0].rotation.x *= 1 - up;
        arms[0].rotation.z = -2.5 * up + Math.sin(time * 13) * 0.28 * up;
      }
      if (pressing > 0) {
        pressing -= dt;
        const out = Math.min(1, pressing * 6, (0.7 - pressing) * 6);
        arms[1].rotation.x = arms[1].rotation.x * (1 - out) - 1.75 * out;
      }
      const angry = raging > 0;
      steam.visible = frown.visible = angry;
      if (angry) {
        raging -= dt;
        steam.scale.setScalar(1 + Math.sin(time * 16) * 0.16);
        // Both fists up, and a stamping foot
        arms.forEach((a, i) => {
          a.rotation.x = -2.2 + Math.sin(time * 24 + i * Math.PI) * 0.35;
          a.rotation.z = (i ? 1 : -1) * 0.25;
        });
        legs[0].rotation.x = -Math.max(0, Math.sin(time * 13)) * 0.6;
        body.position.y = Math.abs(Math.sin(time * 13)) * 0.035;
      }
      body.rotation.z = angry ? Math.sin(time * 38) * 0.022 : 0;
      // He looks at you when you are in front of him
      const turn = around(Math.atan2(eye.x - at.x, eye.z - at.z) - root.rotation.y);
      const goal = !next && Math.abs(turn) < 1.5 ? THREE.MathUtils.clamp(turn, -0.8, 0.8) : 0;
      head.rotation.y += (goal - head.rotation.y) * (1 - Math.exp(-dt * 5));
      head.rotation.x = Math.sin(time * 0.9) * 0.03;
      head.rotation.z = angry ? Math.sin(time * 21) * 0.09 : 0;
      lids.visible = time % 3.7 < 0.13;
    },
  };
}


export function makeCat(material: THREE.Material) {
  const [fur, dark, white] = ["#f2913a", "#cf6c22", "#fff3dc"];
  const root = new THREE.Group();
  root.add(shadow(0.62, 0.42));
  const add = maker(root, material, 0.034);
  const band = (from: number, step: number) => (x: number, y: number, z: number) => (z - from) % step === 0 && y > 0;

  // Sitting: one body that leans back on its hips
  const sitting = add(new Blocks()
    .round(-4, 0, -6, 8, 8, 10, 3, fur)
    .round(-3, 3, -3, 6, 9, 7, 2, fur)
    .round(-2, 2, 3, 4, 8, 2, 1, white)
    .box(-3, 0, 3, 2, 6, 2, fur).box(1, 0, 3, 2, 6, 2, fur)
    .box(-3, 0, 3, 2, 1, 3, white).box(1, 0, 3, 2, 1, 3, white)
    .round(-5, 0, -4, 2, 4, 6, 1, dark).round(3, 0, -4, 2, 4, 6, 1, dark)
    .box(-2, 11, -3, 4, 1, 1, dark).box(-2, 8, -4, 4, 1, 2, dark).box(-3, 6, -6, 6, 1, 2, dark));
  // Standing: a long body on four legs
  const standing = new THREE.Group();
  root.add(standing);
  add(new Blocks()
    .round(-3, 0, -8, 6, 6, 16, 2, fur)
    .round(-3, 0, -8, 6, 6, 16, 2, dark, (x, y, z) => band(-7, 4)(x, y, z) && y > 2)
    .box(-2, 0, -5, 4, 1, 11, white), 0, 5, 0, standing);
  const paw = () => new Blocks().box(-1, -5, -1, 2, 6, 2, fur).box(-1, -5, -1, 2, 1, 3, white);
  const paws = [[-2, 5], [2, 5], [-2, -6], [2, -6]].map(([x, z]) => add(paw(), x, 5, z, standing));

  const head = new THREE.Group();
  root.add(head);
  add(new Blocks()
    .round(-5, 0, -4, 10, 8, 8, 2, fur)
    .box(-5, 7, -1, 3, 2, 2, fur).box(-5, 9, -1, 2, 1, 2, fur).box(2, 7, -1, 3, 2, 2, fur).box(3, 9, -1, 2, 1, 2, fur)
    .box(-4, 7, 1, 1, 2, 1, "#ffb3a8").box(3, 7, 1, 1, 2, 1, "#ffb3a8")
    .box(-1, 7, -2, 2, 1, 5, dark).box(-3, 7, -3, 1, 1, 3, dark).box(2, 7, -3, 1, 1, 3, dark)
    .round(-3, 0, 3, 6, 3, 2, 0, white)
    .box(-1, 2, 5, 2, 1, 1, "#e0606a")
    .box(-4, 3, 4, 2, 2, 1, INK).box(2, 3, 4, 2, 2, 1, INK).set(-4, 4, 4, "#c9f7a8").set(2, 4, 4, "#c9f7a8"), 0, 0, 0, head);
  const mouth = add(new Blocks().box(-1, 0, 0, 2, 1, 1, "#8e2f3a"), 0, 0.5, 4.3, head);
  mouth.visible = false;
  const collar = add(new Blocks().box(-3, 0, -3, 6, 1, 6, "#2f5fe0").box(-1, -1, 3, 2, 2, 1, "#ffcb3d"), 0, -1, 0, head);
  collar.visible = true;

  const tail = new THREE.Group();
  root.add(tail);
  add(new Blocks().box(-1, 0, -1, 2, 8, 2, fur).box(-1, 3, -1, 2, 1, 2, dark), 0, 0, 0, tail);
  const tip = new THREE.Group();
  tip.position.y = 8 * 0.034;
  tail.add(tip);
  add(new Blocks().box(-1, 0, -1, 2, 6, 2, fur).box(-1, 1, -1, 2, 1, 2, dark).box(-1, 5, -1, 2, 2, 2, white), 0, 0, 0, tip);

  /** Free places on the pavement. */
  const spots = [[-1.75, 1.95], [-0.95, 2.35], [1.05, 2.3], [2.3, 2.05]];
  let goal: number[] | null = null;
  let rest = 5;
  let meow = 0;
  let hop = 0;
  let face = 0.35;
  root.position.set(spots[0][0], 0, spots[0][1]);

  const pose = (walking: boolean) => {
    sitting.visible = !walking;
    standing.visible = walking;
    head.position.set(0, (walking ? 8 : 11) * 0.034, (walking ? 9 : 2) * 0.034);
    tail.position.set(0, (walking ? 9 : 1.5) * 0.034, (walking ? -7 : -6) * 0.034);
    tail.rotation.x = walking ? -0.5 : -1.25;
  };
  pose(false);

  return {
    root,
    meow(jump = false) {
      meow = 0.75;
      if (jump) hop = 0.45;
    },
    update(dt: number, time: number) {
      const at = root.position;
      if (goal) {
        const [dx, dz] = [goal[0] - at.x, goal[1] - at.z];
        const far = Math.hypot(dx, dz);
        face = Math.atan2(dx, dz);
        const step = 0.55 * dt;
        if (far < step) {
          goal = null;
          rest = 7 + Math.random() * 7;
          face = (Math.random() - 0.5) * 1.1;
          pose(false);
        } else at.set(at.x + (dx / far) * step, 0, at.z + (dz / far) * step);
      } else if ((rest -= dt) < 0) {
        const others = spots.filter(([x]) => Math.abs(x - at.x) > 0.3);
        goal = others[Math.floor(Math.random() * others.length)];
        pose(true);
      }
      root.rotation.y += around(face - root.rotation.y) * (1 - Math.exp(-dt * 6));
      paws.forEach((p, i) => (p.rotation.x = goal ? Math.sin(time * 11 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.6 : 0));
      tail.rotation.z = Math.sin(time * 1.9) * 0.3;
      tip.rotation.z = Math.sin(time * 1.9 - 0.9) * 0.55;
      tip.rotation.x = goal ? -0.4 : 0.7;
      sitting.scale.y = 1 + Math.sin(time * 2.2) * 0.012;
      meow = Math.max(0, meow - dt);
      hop = Math.max(0, hop - dt);
      at.y = Math.sin((hop / 0.45) * Math.PI) * 0.28;
      mouth.visible = meow > 0;
      head.rotation.x = meow > 0 ? -0.3 : 0;
      head.rotation.y = goal ? 0 : Math.sin(time * 0.55) * 0.5 * (Math.sin(time * 0.21) > -0.2 ? 1 : 0);
      head.rotation.z = Math.sin(time * 0.8) * 0.06;
    },
  };
}

/** Casablanca's little red taxi, and a delivery van. One of them passes now and then. */
export function makeTraffic(material: THREE.Material) {
  const root = new THREE.Group();
  const size = 0.085;
  const wheel = () => new Blocks().round(-3, -3, -1, 6, 6, 2, 2, "#221c33").box(-1, -1, 1, 2, 2, 1, "#c5cbd9").box(-1, -1, -2, 2, 2, 1, "#c5cbd9");
  const vehicle = (blocks: Blocks, axles: number[]) => {
    const g = new THREE.Group();
    const add = maker(g, material, size);
    add(blocks);
    const wheels = axles.flatMap((x) => [-6, 7].map((z) => add(wheel(), x, 3, z)));
    const dark = shadow(axles[1] * size * 3.4, 1.5);
    g.add(dark);
    g.visible = false;
    // You can still click the door behind a passing taxi
    g.traverse((o) => (o.raycast = () => {}));
    root.add(g);
    return { g, wheels };
  };
  const [red, deep, glass, chrome] = ["#d8293f", "#a81d31", "#9fd4ea", "#d5dbe8"];
  const taxi = new Blocks()
    .round(-21, 3, -7, 42, 8, 14, 2, red)
    .box(-21, 4, -7, 42, 1, 14, deep)
    .round(-13, 10, -6, 24, 8, 12, 2, red)
    .box(-11, 11, 5, 9, 5, 1, glass).box(0, 11, 5, 8, 5, 1, glass)
    .box(-11, 11, -6, 9, 5, 1, glass).box(0, 11, -6, 8, 5, 1, glass)
    .box(10, 11, -5, 1, 5, 10, glass).box(-13, 11, -5, 1, 5, 10, glass)
    .box(-3, 7, 7, 3, 1, 1, chrome).box(6, 7, 7, 3, 1, 1, chrome)
    .box(20, 7, -6, 1, 2, 3, "#fff3b0").box(20, 7, 3, 1, 2, 3, "#fff3b0").box(-21, 7, -6, 1, 2, 3, "#ff7a3d").box(-21, 7, 3, 1, 2, 3, "#ff7a3d")
    // Roof rack and the taxi sign
    .box(-9, 18, -5, 16, 1, 1, chrome).box(-9, 18, 4, 16, 1, 1, chrome)
    .box(-4, 18, -3, 6, 3, 6, "#ffcb3d").box(-3, 19, 3, 4, 1, 1, INK);
  const van = new Blocks()
    .round(-23, 3, -8, 46, 9, 16, 2, "#fff3d6")
    .round(-23, 10, -8, 34, 14, 16, 2, "#fff3d6")
    .round(9, 10, -7, 9, 9, 14, 2, "#fff3d6")
    .box(-23, 6, -8, 46, 3, 16, "#1aa67d")
    .box(11, 11, 6, 5, 6, 2, glass).box(11, 11, -8, 5, 6, 2, glass).box(17, 11, -6, 1, 6, 12, glass)
    .box(22, 7, -7, 1, 2, 3, "#fff3b0").box(22, 7, 4, 1, 2, 3, "#fff3b0")
    .box(-16, 13, 8, 18, 6, 1, "#ffcb3d").box(-14, 15, 9, 14, 2, 1, INK);
  const fleet = [vehicle(taxi, [-13, 13]), vehicle(van, [-14, 14])];

  let turn = 0;
  let wait = 3;
  let going: { car: (typeof fleet)[number]; way: number; x: number } | null = null;
  return {
    root,
    /** Calls `passing` when one sets off, with its direction and how many seconds until it is in front of you. */
    update(dt: number, passing: (way: number, soon: number) => void) {
      if (!going) {
        if ((wait -= dt) > 0) return;
        const way = turn % 2 ? -1 : 1;
        going = { car: fleet[turn % 3 === 2 ? 1 : 0], way, x: -way * 17 };
        turn++;
        going.car.g.visible = true;
        going.car.g.rotation.y = way > 0 ? 0 : Math.PI;
        passing(way, 17 / 7.5);
      }
      const { car, way } = going;
      going.x += way * 7.5 * dt;
      car.g.position.set(going.x, -0.13 + Math.abs(Math.sin(going.x * 2.2)) * 0.012, 4.75);
      car.wheels.forEach((w) => (w.rotation.z -= (7.5 * dt) / (3 * size)));
      if (Math.abs(going.x) > 17.5) {
        car.g.visible = false;
        going = null;
        wait = 9 + Math.random() * 9;
      }
    },
  };
}
