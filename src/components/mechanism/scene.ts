import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { buildMechanism, type Mechanism } from "./build";
import { CARRIER_RADIUS, solveTrain } from "./gears";
import { PART_IDS, type PartId, type Pose, POSES } from "./parts";

/** The square, in CSS pixels relative to the canvas, that the object is framed in. */
export interface Frame {
  x: number;
  y: number;
  size: number;
}

export interface MechanismScene {
  setFrame(frame: Frame): void;
  /** Where the object should settle. `snap` skips the easing. */
  setPose(pose: Pose, snap?: boolean): void;
  /** Turns the crank by hand, in radians. Movement coasts to a stop. */
  turn(radians: number): void;
  lean(x: number, y: number): void;
  highlight(part: PartId | null): void;
  setVisible(visible: boolean): void;
  resize(width: number, height: number): void;
  /** Screen position of a part, for its label. */
  locate(part: PartId): { x: number; y: number };
  onFrame(callback: () => void): void;
  dispose(): void;
}

const FOV = 24;
/** Half the height of the square the object is framed in, in scene units. */
const HALF_EXTENT = 2.02;

/** How far each part travels along the axis when the object is taken apart. */
const TRAVEL: Record<PartId, { up: number; out: number; order: number }> = {
  dial: { up: 1.24, out: 0, order: 0 },
  gears: { up: 0.36, out: 0, order: 0.12 },
  arbor: { up: 0, out: 0, order: 0 },
  discs: { up: -0.36, out: 0, order: 0.12 },
  plate: { up: -1.04, out: 0, order: 0 },
  crank: { up: 0.36, out: 0.24, order: 0.2 },
};

/** Points on each part that its label is tied to. */
const LABEL_POINT: Record<PartId, [number, number, number]> = {
  dial: [-1.6, 0.18, 0],
  gears: [-1.3, 0.07, 0],
  arbor: [-0.05, 0.86, 0],
  discs: [-1.02, -0.1, 0],
  plate: [-1.5, -0.29, 0],
  crank: [0.06, 0.46, 0],
};

/** The studio: a few large lights in a dark room, for the metal to reflect. */
function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color(0x050506);
  const light = (w: number, h: number, color: number, power: number, at: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  light(5, 3.2, 0xfff4e6, 4.4, [-3.5, 6.5, 3]); // key, above and to the left
  light(1.1, 9, 0xdfe9f2, 9, [6.5, 2.6, -1.5]); // cool strip, right edge
  light(0.7, 8, 0xffffff, 7, [-7, 0.6, -2.5]); // thin strip, left edge
  light(7, 0.5, 0xffc890, 7, [1, -1.2, 7]); // low warm line in front
  light(9, 1, 0xeef2f5, 3, [0, 4.5, -7]); // back rim
  light(3, 3, 0xffe3c2, 1.1, [4, 6, 5]); // fill
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.015);
  generator.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return target;
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Creates the scene on a canvas. Building is spread over several tasks and
 * shaders compile in the background, so the page stays responsive.
 * Rendering stops completely once nothing is moving.
 */
export async function createMechanismScene(
  canvas: HTMLCanvasElement,
  options: { compact: boolean; fontFamily: string; maxPixelRatio: number },
): Promise<MechanismScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 30);
  camera.position.z = HALF_EXTENT / Math.tan(MathUtils.degToRad(FOV / 2));

  const environment = studio(renderer);
  scene.environment = environment.texture;
  await nextTask();

  const steps = buildMechanism(
    {
      detail: options.compact ? 0.65 : 1,
      dialTexture: options.compact ? 1024 : 2048,
      anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    },
    options.fontFamily,
  );
  let step = steps.next();
  while (!step.done) {
    await nextTask();
    step = steps.next();
  }
  const mechanism: Mechanism = step.value;

  const holder = new Group();
  holder.add(mechanism.root);
  scene.add(holder);

  const key = new DirectionalLight(0xfff1e0, 1.9);
  key.position.set(-3.2, 5.2, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(options.compact ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 2, far: 13 });
  key.shadow.normalBias = 0.012;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 3;
  scene.add(key, new AmbientLight(0xffffff, 0.12));

  // ── State ──
  const now: Pose = { ...POSES.hero };
  let goal: Pose = { ...now };
  const lean = { x: 0, y: 0, goalX: 0, goalY: 0 };
  let crank = 0;
  let speed = 0;
  let active: PartId | null = null;
  const glow = Object.fromEntries(PART_IDS.map((id) => [id, 1])) as Record<PartId, number>;
  const baseColors = PART_IDS.flatMap((id) => mechanism.materials[id].map((m) => ({ id, m, color: m.color.clone(), emissive: m.emissiveIntensity })));

  let visible = false;
  let raf = 0;
  let last = 0;
  let width = 1;
  let height = 1;
  let ratio = Math.min(window.devicePixelRatio || 1, options.maxPixelRatio);
  let frame: Frame = { x: 0, y: 0, size: 1 };
  const listeners: Array<() => void> = [];

  // Frame-time watch: if the device can't keep up, drop resolution, not frames.
  let slow = 0;

  function applyFrame() {
    camera.setViewOffset(frame.size, frame.size, -frame.x, -frame.y, width, height);
  }

  function applySize() {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    applyFrame();
  }

  function applyState() {
    const { moving, parts } = mechanism;
    const train = solveTrain(crank);
    moving.crank.rotation.y = train.crank;
    moving.ring.rotation.y = train.ring;
    moving.carrier.rotation.y = train.carrier;
    (moving.carrier.userData.pointer as Group).rotation.y = train.carrier + Math.PI / 3;
    moving.discs.rotation.y = -train.ring * 1.5;
    moving.planets.forEach((planet, k) => {
      const at = train.carrier + (k * 2 * Math.PI) / moving.planets.length;
      planet.position.set(CARRIER_RADIUS * Math.cos(at), 0, -CARRIER_RADIUS * Math.sin(at));
      planet.rotation.y = train.planets[k];
    });

    for (const id of PART_IDS) {
      const { up, out, order } = TRAVEL[id];
      const t = MathUtils.clamp((now.explode - order * (1 - now.explode)) / 1, 0, 1);
      parts[id].position.y = up * t;
      const length = Math.hypot(moving.crank.position.x, moving.crank.position.z);
      if (out) {
        parts[id].position.x = (moving.crank.position.x / length) * out * t;
        parts[id].position.z = (moving.crank.position.z / length) * out * t;
      }
    }
    // The arbor is one long rod: hidden when closed, the axis of everything when open.
    const top = MathUtils.lerp(0.2, 1.62, now.explode);
    const bottom = MathUtils.lerp(-0.34, -1.48, now.explode);
    moving.arborRod.scale.y = top - bottom;
    moving.arborRod.position.y = (top + bottom) / 2;

    holder.rotation.set(now.tilt + lean.y, 0, now.roll, "ZXY");
    holder.scale.setScalar(now.scale);
    mechanism.root.rotation.y = now.yaw + lean.x;
    mechanism.root.position.y = MathUtils.lerp(0.05, -0.1, now.explode);

    for (const { id, m, color, emissive } of baseColors) {
      m.color.copy(color).multiplyScalar(glow[id]);
      m.emissiveIntensity = emissive * glow[id];
    }
  }

  /** Eases everything towards its goal; returns true while something still moves. */
  function advance(dt: number) {
    const k = 1 - Math.exp(-dt * 7);
    let moving = false;
    for (const key of ["tilt", "yaw", "roll", "explode", "scale"] as const) {
      const d = goal[key] - now[key];
      now[key] += d * k;
      if (Math.abs(d) > 0.0005) moving = true;
    }
    lean.x += (lean.goalX - lean.x) * k * 0.6;
    lean.y += (lean.goalY - lean.y) * k * 0.6;
    if (Math.abs(lean.goalX - lean.x) + Math.abs(lean.goalY - lean.y) > 0.0005) moving = true;

    speed *= Math.exp(-dt * 0.42);
    if (Math.abs(speed) < 0.035) speed = 0;
    else moving = true;
    crank += speed * dt;

    for (const id of PART_IDS) {
      const target = active === null ? 1 : active === id ? 1.18 : 0.3;
      glow[id] += (target - glow[id]) * k;
      if (Math.abs(target - glow[id]) > 0.004) moving = true;
    }
    return moving;
  }

  function render(time: number) {
    raf = 0;
    if (!visible) return;
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60;
    if (last && time - last > 26 && time - last < 200) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.8);
      slow = 0;
      applySize();
    }
    last = time;

    const moving = advance(dt);
    applyState();
    renderer.render(scene, camera);
    for (const listener of listeners) listener();
    if (moving) raf = requestAnimationFrame(render);
    else last = 0;
  }

  function wake() {
    if (visible && !raf) raf = requestAnimationFrame(render);
  }

  const point = new Vector3();

  applySize();
  applyState();
  await renderer.compileAsync(scene, camera);

  return {
    setFrame(next) {
      if (next.x === frame.x && next.y === frame.y && next.size === frame.size) return;
      frame = next;
      applyFrame();
      wake();
    },
    setPose(pose, snap = false) {
      goal = { ...pose };
      if (snap) Object.assign(now, pose);
      wake();
    },
    turn(radians) {
      speed = MathUtils.clamp(speed + radians, -5, 5);
      wake();
    },
    lean(x, y) {
      lean.goalX = x;
      lean.goalY = y;
      wake();
    },
    highlight(part) {
      if (part === active) return;
      active = part;
      wake();
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      last = 0;
      if (!next && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      wake();
    },
    resize(w, h) {
      if (w === width && h === height) return;
      width = w;
      height = h;
      applySize();
      // Resizing clears the canvas, so draw at once instead of on the next frame.
      if (visible) renderer.render(scene, camera);
      wake();
    },
    locate(part) {
      const [x, y, z] = LABEL_POINT[part];
      if (part === "crank") {
        // Beside the crank, not on it: the label must stay still while it turns.
        mechanism.parts.crank.localToWorld(point.copy(mechanism.moving.crank.position));
        point.x += x * now.scale;
        point.y += y * now.scale;
      } else {
        // The left edge as seen from the camera, whatever the yaw.
        const turn = mechanism.root.rotation.y;
        point.set(x * Math.cos(turn), y, x * Math.sin(turn) + z);
        mechanism.parts[part].localToWorld(point);
      }
      point.project(camera);
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
    },
    onFrame(callback) {
      listeners.push(callback);
    },
    dispose() {
      visible = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          for (const value of Object.values(m)) {
            if (value instanceof Texture) value.dispose();
          }
          m.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
