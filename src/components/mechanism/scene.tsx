import { advance, createRoot, extend } from "@react-three/fiber";
import {
  DirectionalLight,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PointLight,
  setConsoleFunction,
  Sprite,
  WebGLRenderer,
} from "three";
import { MechanismContext } from "./context";
import { buildGeometries } from "./geometry";
import { InteractionController, type Pace } from "./interaction-controller";
import { buildStudio } from "./lighting-rig";
import { MaterialSet, type Quality } from "./materials";
import { MechanicalGyroscope } from "./mechanical-gyroscope";
import type { PartId, Pose } from "./parts";
import { RenderLoop } from "./render-loop";

/** The square, in CSS pixels relative to the canvas, that the object is framed in. */
export interface Frame {
  x: number;
  y: number;
  size: number;
}

export interface MechanismScene {
  setFrame(frame: Frame): void;
  setPose(pose: Pose, pace: Pace): void;
  /** The pointer, -1 to 1 on both axes. */
  setLean(x: number, y: number): void;
  /** Whether a point on the canvas, in CSS pixels, is on the object. */
  covers(x: number, y: number): boolean;
  grab(): void;
  /** Turns the object by hand, in radians across and down. */
  dragBy(across: number, down: number): void;
  letGo(): void;
  /** Undoes what was done by hand. */
  putBack(atOnce?: boolean): void;
  highlight(part: PartId | null): void;
  setVisible(visible: boolean): void;
  resize(width: number, height: number): void;
  /** Screen position of the left edge of a part, for its label. */
  locate(part: PartId): { x: number; y: number };
  /** Called after every frame that was drawn. */
  onFrame(callback: () => void): void;
  /** What the last frame cost, for testing. */
  stats(): { calls: number; triangles: number; geometries: number; textures: number; ratio: number };
  dispose(): void;
}

export interface SceneOptions {
  /** Phones: simpler shapes and materials, no shadows. */
  compact: boolean;
  /** Reduced motion: nothing moves unless the visitor moves it. */
  calm: boolean;
  fontFamily: string;
  maxPixelRatio: number;
  width: number;
  height: number;
}

const FOV = 24;
/** Half the height of the square the object is framed in, in scene units. */
const HALF_EXTENT = 2.02;

/**
 * React Three Fiber 9.8 still makes a THREE.Clock for itself, and three.js
 * warns about that in every visitor's console. Nothing here uses it.
 */
function createQuietRoot(canvas: HTMLCanvasElement) {
  setConsoleFunction((type, message, ...rest) => {
    if (!message.includes("THREE.Clock")) console[type](message, ...rest);
  });
  try {
    return createRoot(canvas);
  } finally {
    setConsoleFunction(null as never);
  }
}

/**
 * Most pixels to draw, whatever the screen: about 2560 × 1640. The text is not
 * on the canvas, so a large monitor only gets a slightly softer object.
 */
const MAX_PIXELS = 4_200_000;

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Creates the scene on a canvas. Shapes are built over several short tasks and
 * shaders compile in the background, so the page stays responsive. Nothing is
 * drawn until setVisible(true), nor while the object is off screen.
 */
export async function createMechanismScene(canvas: HTMLCanvasElement, options: SceneOptions): Promise<MechanismScene> {
  // Only what the scene uses, so the rest of three.js can be left out of the download.
  extend({ DirectionalLight, Group, InstancedMesh, Mesh, PointLight, Sprite });

  /** Part of the resolution that is kept: less on devices that can't keep up. */
  let kept = 1;
  const pixelRatio = (w: number, h: number) =>
    kept * Math.min(window.devicePixelRatio || 1, options.maxPixelRatio, Math.sqrt(MAX_PIXELS / (w * h)));
  const camera = Object.assign(new PerspectiveCamera(FOV, 1, 1, 40), { manual: true });
  camera.position.z = HALF_EXTENT / Math.tan(MathUtils.degToRad(FOV / 2));

  const root = createQuietRoot(canvas);
  let gl!: WebGLRenderer;
  await root.configure({
    gl: (defaults) =>
      (gl = new WebGLRenderer({ ...defaults, alpha: true, antialias: true, powerPreference: "high-performance" })),
    camera,
    dpr: pixelRatio(options.width, options.height),
    size: { width: options.width, height: options.height, top: 0, left: 0 },
    shadows: options.compact ? false : "percentage",
    frameloop: "never",
  });
  gl.setClearColor(0x000000, 0);
  gl.toneMappingExposure = 1.08;

  // The first thing drawn, and with it the first shaders compiled: a task of its own.
  await nextTask();
  const studio = buildStudio(gl);

  const quality: Quality = { detail: options.compact ? 0.6 : 1, fine: !options.compact, anisotropy: 8 };
  const steps = buildGeometries(quality.detail);
  await nextTask();
  let step = steps.next();
  while (!step.done) {
    await nextTask();
    step = steps.next();
  }
  const geometry = step.value;
  await nextTask();
  const materials = new MaterialSet(quality, options.fontFamily);
  await nextTask();

  const controller = new InteractionController(options.calm);
  const mechanism = { geometry, materials, controller, studio: studio.texture, shadows: !options.compact };
  // The first render of a root is synchronous, so the scene is complete when it returns
  // and all its shaders can be prepared before the first frame asks for them.
  const store = root.render(
    <MechanismContext value={mechanism}>
      <MechanicalGyroscope />
    </MechanismContext>,
  );
  const state = () => store.getState();
  await gl.compileAsync(state().scene, camera);

  let { width, height } = options;
  let frame: Frame = { x: 0, y: 0, size: Math.min(width, height) };
  let visible = false;

  /** Points the camera so that the square on the page and the object line up. */
  function aim() {
    camera.setViewOffset(frame.size, frame.size, -frame.x, -frame.y, width, height);
    loop.wake();
  }

  const listeners: Array<() => void> = [];
  // The shadow is the whole object drawn a second time, so not with every frame.
  let shadowEvery = 2;
  let shadowIn = 0;
  gl.shadowMap.autoUpdate = false;
  let lastTime = 0;

  function draw(seconds: number) {
    const moving = controller.advance(Math.min(seconds - lastTime, 0.05));
    lastTime = seconds;
    if (--shadowIn <= 0) {
      gl.shadowMap.needsUpdate = true;
      shadowIn = shadowEvery;
    }
    advance(seconds, false, state());
    for (const listener of listeners) listener();
    return moving;
  }

  const loop = new RenderLoop({
    draw,
    restless: !options.calm,
    easeOff() {
      if (kept > 0.6) {
        kept *= 0.8;
        state().setDpr(pixelRatio(width, height));
        return true;
      }
      if (shadowEvery < 6) {
        shadowEvery = 6;
        return true;
      }
      return false;
    },
  });

  return {
    setFrame(next) {
      if (next.x === frame.x && next.y === frame.y && next.size === frame.size) return;
      frame = next;
      aim();
    },
    setPose(pose, pace) {
      controller.setPose(pose, pace);
      if (pace === "snap") shadowIn = 0;
      loop.wake();
    },
    setLean(x, y) {
      controller.setLean(x, y);
      if (!options.calm) loop.wake();
    },
    covers(x, y) {
      if (!visible) return false;
      const unit = (2 * HALF_EXTENT) / frame.size;
      return controller.covers((x - frame.x - frame.size / 2) * unit, (frame.y + frame.size / 2 - y) * unit);
    },
    grab: () => controller.grab(),
    dragBy(across, down) {
      controller.dragBy(across, down);
      loop.wake();
    },
    letGo() {
      controller.letGo();
      loop.wake();
    },
    putBack(atOnce) {
      controller.putBack(atOnce);
      loop.wake();
    },
    highlight(part) {
      controller.highlight(part);
      loop.wake();
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      shadowIn = 0;
      if (next) loop.start();
      else loop.stop();
    },
    resize(w, h) {
      if (w === width && h === height) return;
      width = w;
      height = h;
      state().setSize(w, h);
      state().setDpr(pixelRatio(w, h));
      aim();
      // Resizing clears the canvas, so draw at once instead of with the next frame.
      if (visible) draw(performance.now() / 1000);
    },
    locate(part) {
      const point = controller.edgeOf(part).project(camera);
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
    },
    onFrame(callback) {
      listeners.push(callback);
    },
    stats() {
      const { render, memory } = gl.info;
      return { ...render, ...memory, ratio: gl.getPixelRatio() } as ReturnType<MechanismScene["stats"]>;
    },
    dispose() {
      visible = false;
      loop.stop();
      root.unmount();
      studio.dispose();
      materials.dispose();
      for (const shape of Object.values(geometry)) shape.dispose();
    },
  };
}
