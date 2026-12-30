import * as THREE from "three";
import { snacks } from "@/content/personal";
import type { Code } from "@/content/projects";
import type { Sound } from "@/lib/sound";
import { ROW_OF_PHOTOS } from "./photos";
import { buildWorld, COL, CORNER, ROW, SWITCH, type Signs } from "./world";

export type Station = "street" | "inside" | "machine" | "shelf" | "label" | "checkout" | "photos";
export type Target = "door" | "cat" | "switch" | `photo:${number}` | Exclude<Station, "street" | "inside"> | `product:${Code}` | `snack:${string}`;

type Shot = { from: [number, number, number]; to: [number, number, number]; fov: number; look: [number, number] };

/** Where the camera stands, what it looks at, and how far you may look around (left/right, up/down). */
const shots: Record<Station, Shot> = {
  street: { from: [0.6, 2.35, 10.2], to: [0, 2.05, 0], fov: 42, look: [0.16, 0.06] },
  inside: { from: [0, 1.75, -0.35], to: [-0.1, 1.38, -6], fov: 72, look: [1.15, 0.5] },
  machine: { from: [-1.93, 1.32, -3.28], to: [-4.05, 1.1, -4.3], fov: 56, look: [0.3, 0.2] },
  shelf: { from: [0.15, 1.55, -5.1], to: [0.15, 1.28, -7.7], fov: 58, look: [0.35, 0.2] },
  label: { from: [-3.2, 1.72, -5.7], to: [-3.25, 1.7, -7.9], fov: 58, look: [0.3, 0.2] },
  checkout: { from: [2.75, 1.85, -1.55], to: [3.0, 1.55, -4.4], fov: 60, look: [0.35, 0.2] },
  // How far away is worked out from the screen
  photos: { from: [2.6, ROW_OF_PHOTOS.y, ROW_OF_PHOTOS.z], to: [ROW_OF_PHOTOS.x, ROW_OF_PHOTOS.y, ROW_OF_PHOTOS.z], fov: 46, look: [0.22, 0.14] },
};

/** Steps back to see the whole thing: on a wide screen, and on a phone. */
const pull: Partial<Record<Station, [number, number]>> = {
  machine: [1.36, 1.8],
  shelf: [1.3, 2.3],
  label: [1.1, 1.9],
  checkout: [1.15, 1.45],
};

const anchors: Record<string, [number, number, number]> = {
  door: [0, 0.62, 0.1],
  machine: [-3.9, 2.58, -4.2],
  shelf: [0.15, 2.45, -7.4],
  label: [-3.25, 2.95, -7.8],
  checkout: [3.05, 2.05, -4.5],
  cashier: [1.35, 2.25, -5],
  photos: [5, 2.5, ROW_OF_PHOTOS.z],
  switch: [SWITCH.x, SWITCH.y + 0.5, SWITCH.z],
};
/** These stay at the edge of the screen while they are beside you, so you know there is something there. */
const edges = ["photos", "switch"];
/** Every how many times somebody turns off the light he loses his temper. */
const PATIENCE = 3;
const atSwitch = { x: -4.42, z: -2.35, face: -Math.PI / 2 };

/** Where the cashier goes when you look at something: beside it, facing you. */
const beside: Partial<Record<Station, { x: number; z: number; face: number }>> = {
  machine: { x: -3.2, z: -6.7, face: 0.4 },
  shelf: { x: 2.25, z: -6.95, face: -0.6 },
  label: { x: -1.7, z: -6.75, face: -0.6 },
};
/** Where he goes by himself. */
const rounds = [
  { x: 1.2, z: -6.55, face: Math.PI },
  { x: 0.95, z: -3.5, face: -0.2 },
  { x: -1.0, z: -6.7, face: Math.PI },
  { x: -2.75, z: -5.75, face: -1.2 },
];

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = THREE.MathUtils.clamp;

export type Shop = ReturnType<typeof createShop>;

export function createShop(
  canvas: HTMLCanvasElement,
  opts: { signs: Signs; photos: string[]; font: string; calm: boolean; light: boolean; onPick: (t: Target) => void; onNoise: (name: Sound, side?: number, soon?: number) => void; onLost: () => void; /** The light went off, he scolds you (0, 1, 2), or it is over. */ onLight: (what: "off" | number | null) => void },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = opts.light ? THREE.BasicShadowMap : THREE.PCFShadowMap;
  // Shadows are drawn again only when something moves
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#4aa9f5");
  const world = buildWorld(scene, opts.signs, opts.photos, opts.font, opts.light);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 120);

  let station: Station = "street";
  let width = 1;
  let height = 1;
  const pos = new THREE.Vector3(...shots.street.from);
  const aim = new THREE.Vector3(...shots.street.to);
  let fov = shots.street.fov;
  const turn = { x: 0, y: 0, tx: 0, ty: 0 };
  const zoom = { now: 1, goal: 1 };
  let flight: { start: number; time: number; wait: number; p: THREE.Vector3; a: THREE.Vector3; f: number; to: Station; done: () => void } | null = null;
  let door = 0;
  let doorGoal = 0;
  let hover: string | null = null;
  /** The printed receipt: it leaves the printer, then floats up to be read. */
  let slip: { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; start: number; tall: number; near: boolean; free: () => [number, number] } | null = null;
  /** The phone's own movement. */
  const tilt = { on: false, yaw: 0, pitch: 0, yaw0: NaN, pitch0: NaN };
  /** Extra coarseness for a phone that cannot keep up. */
  let relief = 1;
  /** The joke with the light switch. */
  const power = { on: true, now: 1, count: 0, step: "idle" as "idle" | "notice" | "run" | "press" | "scold", left: 0 };
  /** The picture you look at, or all three. */
  let photo: number | null = null;
  let sweep: { start: number; p: THREE.Vector3; a: THREE.Vector3 } | null = null;
  /** His words over his head, wherever he is. */
  const spots: typeof anchors = { ...anchors, grumble: [0, 0, 0] };
  const falling: { mesh: THREE.Mesh; start: number; x: number; y: number }[] = [];
  const labels = new Map<string, HTMLElement>();

  /** The street has to fit a phone too, so step back when the window is narrow. */
  function placed(s: Station) {
    const shot = shots[s];
    const p = new THREE.Vector3(...shot.from);
    const a = new THREE.Vector3(...shot.to);
    let f = shot.fov;
    const ratio = width / height;
    if (s === "street") {
      const need = 5.6 / (2 * Math.tan(THREE.MathUtils.degToRad(f / 2)) * ratio);
      if (need > p.z) p.z = Math.min(need, 15);
    } else if (s === "inside") {
      if (ratio < 1) f = 92;
    } else if (s === "photos") {
      const one = photo === null ? null : world.photos.frames[photo];
      const [w, h] = one ? [one.w + 0.22, one.h + 0.2] : [world.photos.row.w + 0.3, world.photos.row.h + 0.5];
      const half = Math.tan(THREE.MathUtils.degToRad(f / 2));
      // Leave room for the buttons above and below
      const [above, below] = height <= 500 ? [58, 56] : [84, 92];
      const far = Math.max(h / (2 * half * (1 - (above + below) / height)), w / (2 * half * ratio * 0.94));
      a.y -= ((below - above) / height) * far * half;
      if (one) a.z = one.group.position.z;
      p.set(a.x - far, a.y, a.z);
    } else p.sub(a).multiplyScalar(pull[s]?.[ratio < 1 ? 1 : 0] ?? 1).add(a);
    return { p, a, f };
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    // Fewer, larger pixels: that is the look, and it is also fast.
    // Close to the machine or the counter there is small detail to see.
    const near = !flight && (station === "machine" || station === "checkout");
    const pixel = (near ? clamp(width / 1366, 1, 2) : width < 700 ? 1.35 : clamp(width / 1000, 1.25, 2.4)) * relief;
    // A receipt has small print, so then the picture gets sharp
    renderer.setPixelRatio(slip?.near || (!flight && station === "photos") ? Math.min(window.devicePixelRatio, 2) : 1 / pixel);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (!flight) {
      const at = placed(station);
      pos.copy(at.p);
      aim.copy(at.a);
      fov = at.f;
    }
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  const ray = new THREE.Raycaster();
  function hit(x: number, y: number): Target | null {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
    for (const h of ray.intersectObjects(scene.children, true)) {
      const mat = (h.object as THREE.Mesh).material as THREE.Material;
      let o: THREE.Object3D | null = h.object;
      let found: string | null = null;
      while (o && !found) {
        found = (o.userData.target as string) ?? null;
        o = o.parent;
      }
      if (!found) {
        if (mat && !Array.isArray(mat) && mat.transparent) continue; // look through glass
        return null;
      }
      if (station === "street") return found === "door" || found === "cat" ? found : null;
      if (found === "door") return "door";
      if (found === "switch") return station === "inside" ? found : null;
      if (found.startsWith("photo:")) return station === "photos" ? (found as Target) : "photos";
      if (found.startsWith("snack:")) return station === "machine" ? (found as Target) : "machine";
      if (found.startsWith("product:")) {
        // From across the room a product means its shelf or machine
        if (station === "shelf") return found as Target;
        let p: THREE.Object3D | null = h.object.parent;
        while (p && !p.userData.target) p = p.parent;
        return (p?.userData.target as Target) ?? null;
      }
      if (found === "machine" && station === "machine") {
        // Beside a snack still counts as that snack
        const p = world.machine.worldToLocal(h.point.clone());
        const [col, row] = [Math.floor((p.x - CORNER.x) / COL), Math.floor((CORNER.y - p.y) / ROW)];
        const beside = col >= 0 && col < 4 && row >= 0 ? snacks[row * 4 + col] : undefined;
        if (beside) return `snack:${beside.code}`;
      }
      return found as Target;
    }
    return null;
  }

  // Drag to look, wheel or pinch to zoom, click to go
  const fingers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let spread = 0;
  const down = (e: PointerEvent) => {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 1) moved = 0;
    if (station !== "street") canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const last = fingers.get(e.pointerId);
    if (!last) {
      if (e.pointerType === "mouse") {
        hover = flight ? null : hit(e.clientX, e.clientY);
        canvas.style.cursor = hover ? "pointer" : station === "street" ? "" : "grab";
        if (station === "street") {
          const r = canvas.getBoundingClientRect();
          turn.tx = -((e.clientX - r.left) / r.width - 0.5) * 0.14;
          turn.ty = -((e.clientY - r.top) / r.height - 0.5) * 0.05;
        }
      }
      return;
    }
    const [dx, dy] = [e.clientX - last.x, e.clientY - last.y];
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const now = Math.hypot(a.x - b.x, a.y - b.y);
      if (spread) zoom.goal = clamp((zoom.goal * spread) / now, 0.45, 1.1);
      spread = now;
    } else if (station !== "street" && moved > 6) {
      const [lx, ly] = shots[station].look;
      turn.tx = clamp(turn.tx + (dx / width) * 1.9, -lx, lx);
      turn.ty = clamp(turn.ty + (dy / height) * 1.2, -ly, ly);
      canvas.style.cursor = "grabbing";
      tilt.yaw0 = tilt.yaw - turn.tx;
      tilt.pitch0 = tilt.pitch - turn.ty;
    }
  };
  const up = (e: PointerEvent) => {
    const known = fingers.delete(e.pointerId);
    spread = 0;
    if (!known || moved > 6 || flight || e.type === "pointercancel") return;
    const t = hit(e.clientX, e.clientY);
    if (t === "cat") {
      world.cat.meow(true);
      opts.onNoise("meow", -0.2);
    } else if (t === "switch") flip();
    else if (t) {
      if (t === "checkout") world.cashier.wave();
      opts.onPick(t);
    }
  };
  const wheel = (e: WheelEvent) => {
    if (station === "street") return; // the page scrolls
    e.preventDefault();
    zoom.goal = clamp(zoom.goal * Math.exp(e.deltaY * 0.001), 0.45, 1.1);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", wheel, { passive: false });

  // Turn or tilt the phone to look around. The compass angles become the direction the back of the phone faces.
  const facing = new THREE.Quaternion();
  const upright = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);
  const screenTurn = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const angles = new THREE.Euler();
  const ahead = new THREE.Vector3();
  const rad = THREE.MathUtils.degToRad;
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.alpha === null || e.beta === null || e.gamma === null) return;
    facing.setFromEuler(angles.set(rad(e.beta), rad(e.alpha), -rad(e.gamma), "YXZ")).multiply(upright);
    facing.multiply(screenTurn.setFromAxisAngle(zAxis, -rad(window.screen.orientation?.angle ?? 0)));
    ahead.set(0, 0, -1).applyQuaternion(facing);
    tilt.yaw = Math.atan2(-ahead.x, -ahead.z);
    tilt.pitch = Math.asin(clamp(ahead.y, -1, 1));
    if (Number.isNaN(tilt.yaw0)) {
      tilt.yaw0 = tilt.yaw;
      tilt.pitch0 = tilt.pitch;
    }
    if (station === "street") return;
    const [lx, ly] = shots[station].look;
    const x = Math.atan2(Math.sin(tilt.yaw - tilt.yaw0), Math.cos(tilt.yaw - tilt.yaw0));
    const y = tilt.pitch - tilt.pitch0;
    turn.tx = clamp(x, -lx, lx);
    turn.ty = clamp(y, -ly, ly);
    // At the edge, let the middle follow, so turning back answers at once
    tilt.yaw0 = tilt.yaw - turn.tx;
    tilt.pitch0 = tilt.pitch - turn.ty;
  };

  const lost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const place = new THREE.Vector3();
  const turnTo = new THREE.Quaternion();
  const size = new THREE.Vector3();
  function moveSlip(now: number) {
    if (!slip) return;
    const t = opts.calm ? 99 : (now - slip.start) / 1000;
    const { mesh, tall } = slip;
    // Out of the printer, line by line
    const k = clamp(Math.ceil((t / 1.7) * 26) / 26, 0.04, 1);
    mesh.material.map!.repeat.y = k;
    mesh.material.map!.offset.y = 1 - k;
    world.printer.localToWorld(mesh.position.set(0, 0.2 + (tall * k) / 2, 0.02));
    world.printer.getWorldQuaternion(mesh.quaternion);
    mesh.scale.set(1, k, 1);
    const f = ease(clamp((t - 2) / 0.9, 0, 1));
    if (f > 0 && !slip.near) {
      slip.near = true;
      mesh.material.depthTest = false;
      mesh.renderOrder = 9;
      resize();
    }
    if (!f) return;
    // Then up to the reader: to the right on a wide screen, in the middle on a phone
    const half = Math.tan(rad(camera.fov / 2));
    const wide = camera.aspect > 1;
    const metre = (2 * half) / height; // one screen pixel, at this distance
    const [above, below] = slip.free();
    // Pinching makes the receipt larger too
    const grow = Math.min(((height - above - below) * metre) / tall, (width * 0.86 * metre) / 0.2) / Math.min(1, zoom.now);
    place.set(wide ? half * camera.aspect * 0.52 : 0, ((below - above) / 2) * metre, -1);
    camera.localToWorld(place);
    camera.getWorldQuaternion(turnTo);
    mesh.position.lerp(place, f);
    mesh.quaternion.slerp(turnTo, f);
    mesh.scale.lerp(size.set(grow, grow, 1), f);
  }
  function dropSlip() {
    if (!slip) return;
    scene.remove(slip.mesh);
    slip.mesh.geometry.dispose();
    slip.mesh.material.map?.dispose();
    slip.mesh.material.dispose();
    slip = null;
    world.paper.visible = true;
    resize();
  }

  /** Somebody touches the switch. */
  function flip() {
    opts.onNoise("click", -0.5);
    // Turn to it, so that nobody misses what happens next
    if (station === "inside") {
      // A narrow screen has to turn further to have him in the middle
      turn.tx = width < height ? 1.08 : 0.74;
      turn.ty = -0.05;
      if (tilt.on) [tilt.yaw0, tilt.pitch0] = [tilt.yaw - turn.tx, tilt.pitch - turn.ty];
    }
    if (power.step !== "idle") return; // he is already on his way
    power.on = false;
    power.step = "notice";
    power.left = 0.9;
    world.setLever(false);
    opts.onLight("off");
  }
  function mind(dt: number) {
    const { cashier } = world;
    const bright = station === "street" || power.on ? 1 : 0;
    if (power.now !== bright) {
      power.now += (bright - power.now) * (opts.calm ? 1 : 1 - Math.exp(-dt * 16));
      if (Math.abs(bright - power.now) < 0.004) power.now = bright;
      world.setLight(power.now);
    }
    if (power.step === "idle" || (power.left -= dt) > 0) return;
    if (power.step === "notice") {
      power.step = "run";
      power.left = Infinity;
      const arrived = () => {
        power.step = "press";
        power.left = 0.35;
        cashier.press();
      };
      if (opts.calm) {
        cashier.put(atSwitch);
        arrived();
      } else cashier.send(atSwitch, true, arrived);
    } else if (power.step === "press") {
      const mood = power.count++ % PATIENCE;
      const angry = mood === PATIENCE - 1;
      power.on = true;
      power.step = "scold";
      power.left = angry ? 4 : 3;
      world.setLever(true);
      opts.onNoise("click", -0.5);
      opts.onNoise(angry ? "angry" : "talk");
      if (opts.calm) cashier.put({ ...atSwitch, face: 1.1 }, angry);
      else {
        cashier.turn(1.1);
        if (angry) cashier.rage();
      }
      opts.onLight(mood);
    } else if (power.step === "scold") {
      power.step = "idle";
      opts.onLight(null);
      if (opts.calm) cashier.put(cashier.home);
      else cashier.send(beside[station] ?? cashier.home, false);
    }
  }

  const v = new THREE.Vector3();
  let slow = 0;
  /** Seconds until the next meow, horn and footstep. */
  let purr = 5;
  let honk = 0;
  let pace = 0;
  let round = 0;
  let settled = false;
  const clock = performance.now();
  let last = clock;
  function frame(now: number) {
    // Below about 24 pictures a second for a while: use slightly larger pixels, once
    slow = now - last > 42 && now - last < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && relief === 1 && !slip) {
      slow = 0;
      relief = 1.35;
      resize();
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = (now - clock) / 1000;
    const soft = opts.calm ? 1 : 1 - Math.exp(-dt * 7);

    if (flight) {
      const t = clamp((now - flight.start - flight.wait) / flight.time, 0, 1);
      const k = ease(t);
      const goal = placed(flight.to);
      pos.lerpVectors(flight.p, goal.p, k);
      aim.lerpVectors(flight.a, goal.a, k);
      fov = flight.f + (goal.f - flight.f) * k;
      if (t >= 1) {
        const { done } = flight;
        flight = null;
        resize();
        done();
      }
    }
    if (sweep && !flight) {
      const k = ease(clamp((now - sweep.start) / (opts.calm ? 1 : 700), 0, 1));
      const goal = placed(station);
      pos.lerpVectors(sweep.p, goal.p, k);
      aim.lerpVectors(sweep.a, goal.a, k);
      if (k >= 1) sweep = null;
    }
    const swinging = Math.abs(doorGoal - door) > 0.004;
    if ((swinging && !opts.light) || (settled && !swinging) || falling.some((f) => now - f.start < 2000)) renderer.shadowMap.needsUpdate = true;
    settled = swinging;
    door += (doorGoal - door) * (opts.calm ? 1 : 1 - Math.exp(-dt * 4.5));
    world.hinge.rotation.y = door * 1.85 + (hover === "door" && doorGoal === 0 ? 0.1 : 0);
    turn.x += (turn.tx - turn.x) * soft;
    turn.y += (turn.ty - turn.y) * soft;
    zoom.now += (zoom.goal - zoom.now) * soft;

    if (!opts.calm) {
      world.board.rotation.z = Math.sin(time * 1.6) * 0.035;
      world.cat.update(dt, time);
      if ((purr -= dt) < 0) {
        purr = 9 + Math.random() * 12;
        world.cat.meow();
        opts.onNoise("meow", clamp(world.cat.root.position.x / 4, -0.7, 0.7));
      }
      world.traffic.update(dt, (way, soon) => {
        opts.onNoise("car", way, soon);
        if (Math.random() < 0.4) honk = soon * 0.7;
      });
      if (honk > 0 && (honk -= dt) <= 0) opts.onNoise("horn", (Math.random() - 0.5) * 0.8);
      world.cashier.update(dt, time, pos, () => {
        if (power.step !== "idle" || (station !== "inside" && station !== "street")) return null;
        const { home, root } = world.cashier;
        // Every second walk leads back to the counter
        return root.position.distanceToSquared(v.set(home.x, 0, home.z)) > 0.1 ? home : rounds[round++ % rounds.length];
      });
      if (world.cashier.walking() && station !== "street" && (pace -= dt) < 0) {
        pace = power.step === "run" ? 0.21 : 0.42;
        opts.onNoise("step");
      }
      world.beltMap.offset.x = -((time * 0.6) % 1);
      world.palms.forEach((p, i) => (p.rotation.z = Math.sin(time * 0.8 + i) * 0.018));
      const step = Math.floor(time * 3);
      world.bulbs.forEach((b, i) => ((b.children[0] as THREE.Mesh).material = (i + step) % 4 ? world.bulbOn : world.bulbOff));
    }
    mind(dt);
    world.photos.approach(station === "photos" && !flight, now);
    world.photos.update(now, opts.calm);
    for (const f of falling) {
      const t = opts.calm ? 9 : (now - f.start) / 1000;
      const m = f.mesh;
      if (t < 0.45) m.position.z = 0.27 + (t / 0.45) * 0.06;
      else {
        const drop = f.y - 4.9 * (t - 0.45) ** 2 * 1.6;
        const floor = 0.31;
        if (drop > floor) {
          m.position.y = drop;
          m.rotation.z = (t - 0.45) * 2.6;
        } else {
          m.position.set(-0.05, 0.305, 0.3);
          m.rotation.z = Math.PI / 2;
        }
      }
    }

    camera.fov = fov * zoom.now;
    camera.position.copy(pos);
    camera.lookAt(aim);
    camera.rotateY(turn.x);
    camera.rotateX(turn.y);
    const lift = station === "street" && !flight ? 0.13 : 0;
    street += (lift - street) * soft;
    camera.setViewOffset(width, height, 0, -street * height, width, height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    moveSlip(now);
    renderer.render(scene, camera);

    const { x: hx, z: hz } = world.cashier.root.position;
    spots.grumble = [hx, 2.42, hz];
    for (const [name, el] of labels) {
      v.set(...spots[name]).project(camera);
      const speech = name === "cashier" || name === "grumble";
      const edge = edges.includes(name);
      const busy = name === "switch" && power.step !== "idle";
      const seen = !busy && v.z < 1 && (speech || edge || Math.abs(v.x) < 1.05) && Math.abs(v.y) < 1.05;
      el.style.visibility = seen ? "visible" : "hidden";
      if (!seen) continue;
      let x = ((v.x + 1) / 2) * width;
      let y = ((1 - v.y) / 2) * height;
      if (speech || edge) {
        const room = el.offsetWidth / 2 + (edge ? 22 : 14);
        const free = clamp(x, room, width - room);
        if (edge) el.dataset.edge = free > x ? "left" : free < x ? "right" : "";
        // At the edge it moves down, away from the name of the vending machine
        if (name === "switch") y += (height * 0.58 - y) * clamp((free - x) / 90, 0, 1);
        x = free;
      }
      el.style.transform = `translate(-50%, -50%) translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
  }
  let street = 0.13;

  let running = false;
  return {
    /** Prepares the drawing programs without freezing the page. */
    async warm() {
      await renderer.compileAsync(scene, camera);
      frame(performance.now());
    },
    /** For measuring. */
    stats: () => ({ draws: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    /** Resolves to whether the phone really reports its movement. */
    async tilt(on: boolean) {
      if (on === tilt.on) return on;
      tilt.on = on;
      tilt.yaw0 = tilt.pitch0 = NaN;
      if (on) window.addEventListener("deviceorientation", onTilt);
      else {
        window.removeEventListener("deviceorientation", onTilt);
        turn.tx = turn.ty = 0;
        return false;
      }
      for (let i = 0; i < 15 && Number.isNaN(tilt.yaw0); i++) await new Promise((done) => setTimeout(done, 100));
      if (!Number.isNaN(tilt.yaw0)) return true;
      window.removeEventListener("deviceorientation", onTilt);
      return (tilt.on = false);
    },
    /** Prints a picture of a receipt. `free` tells how many pixels to leave at the top and the bottom. */
    print(picture: HTMLCanvasElement, free: () => [number, number]) {
      dropSlip();
      const map = new THREE.CanvasTexture(picture);
      map.colorSpace = THREE.SRGBColorSpace;
      map.generateMipmaps = false;
      map.minFilter = THREE.LinearFilter;
      const tall = (0.2 * picture.height) / picture.width;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.2, tall), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
      scene.add(mesh);
      world.paper.visible = false;
      slip = { mesh, start: performance.now(), tall, near: false, free };
    },
    unprint: dropSlip,
    /** Draws only while somebody can see it. */
    run(on: boolean) {
      if (on === running) return;
      running = on;
      last = performance.now();
      renderer.setAnimationLoop(on ? frame : null);
    },
    go(to: Station) {
      photo = null;
      const throughDoor = (station === "street") !== (to === "street");
      station = to;
      sweep = null;
      dropSlip();
      if (!opts.calm && power.step === "idle") {
        const { cashier } = world;
        cashier.send(beside[to] ?? cashier.home, to !== "inside" && to !== "street");
        if (to === "inside" || to === "checkout") cashier.wave();
      }
      // Wherever the phone points now becomes straight ahead
      if (tilt.on) [tilt.yaw0, tilt.pitch0] = [tilt.yaw, tilt.pitch];
      doorGoal = to === "street" ? 0 : throughDoor ? 1 : 0;
      turn.tx = turn.ty = 0;
      zoom.goal = 1;
      hover = null;
      canvas.style.cursor = to === "street" ? "" : "grab";
      return new Promise<void>((done) => {
        flight?.done();
        if (throughDoor && to === "street") doorGoal = 1;
        flight = {
          start: performance.now(),
          wait: opts.calm ? 0 : throughDoor ? 350 : 0,
          time: opts.calm ? 1 : throughDoor ? 2300 : 1300,
          p: pos.clone(), a: aim.clone(), f: fov, to,
          done: () => {
            doorGoal = 0; // it swings shut behind you
            done();
          },
        };
      });
    },
    flip,
    /** Movement on or off, while the shop is open. */
    setCalm(to: boolean) {
      if (to === opts.calm) return;
      opts.calm = to;
      if (to) return;
      // Leave no still pose behind
      if (power.step === "idle") world.cashier.send(beside[station] ?? world.cashier.home, true);
    },
    /** Goes up to one picture, or back to all three. */
    show(which: number | null) {
      if (station !== "photos") return;
      photo = which;
      turn.tx = turn.ty = 0;
      zoom.goal = 1;
      // No new sharpness in between: the pictures are already there
      sweep = { start: performance.now(), p: pos.clone(), a: aim.clone() };
    },
    track(name: string, el: HTMLElement | null) {
      if (el) labels.set(name, el);
      else labels.delete(name);
    },
    /** A product falls into the tray. */
    vend(code: string) {
      const slot = world.slots.get(code);
      if (!slot) return;
      falling.splice(0).forEach((f) => world.machine.remove(f.mesh));
      const mesh = slot.clone();
      world.machine.add(mesh);
      falling.push({ mesh, start: performance.now(), x: slot.position.x, y: slot.position.y });
    },
    setBasket(codes: readonly Code[]) {
      world.belt.clear();
      codes.forEach((code, i) => {
        const m = new THREE.Mesh(world.packShape(code, 0.3), world.solid);
        m.position.set(-1.25 + (i % 5) * 0.3, 1.02, 0.15 - Math.floor(i / 5) * 0.22);
        m.castShadow = true;
        world.belt.add(m);
      });
      renderer.shadowMap.needsUpdate = true;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      watcher.disconnect();
      window.removeEventListener("deviceorientation", onTilt);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
      world.photos.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material].flat()) {
          (mat as THREE.MeshLambertMaterial | undefined)?.map?.dispose();
          mat?.dispose();
        }
      });
      renderer.dispose();
    },
    /** For taking pictures of the scene. */
    pose(from: [number, number, number], to: [number, number, number], angle: number) {
      flight = null;
      street = 0;
      station = "inside";
      pos.set(...from);
      aim.set(...to);
      fov = angle;
      frame(performance.now());
    },
  };
}
