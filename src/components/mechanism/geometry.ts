import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Matrix4,
  Path,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { gearOutline, pitchRadius, type Point, TEETH } from "./gears";

/**
 * Every shape in the gyroscope, made in code: no model files. Pieces that move
 * together and share a material are merged, so the whole object stays within a
 * few dozen draw calls.
 *
 * Rings lie in the XY plane with their axis along Z.
 */

const TAU = Math.PI * 2;

/** Outer radius, thickness and half the width of each ring band. */
export const RING = {
  outer: { r: 1.6, depth: 0.068, half: 0.14 },
  middle: { r: 1.43, depth: 0.06, half: 0.122 },
  inner: { r: 1.265, depth: 0.054, half: 0.106 },
  cradle: { r: 1.03, depth: 0.05, half: 0.092 },
} as const;

/** The glass sphere. The core is drawn at this size and scaled as a whole to fit its cradle. */
const GLASS_RADIUS = 0.6;
export const CORE_SCALE = 1.25;
/** Outer edge of the core's belt, where the struts take hold. */
export const CORE_RADIUS = (GLASS_RADIUS + 0.05) * CORE_SCALE;

/** How deep the brushed face sits below the polished edges. */
const RECESS = 0.007;
const LIP = 0.014;
const CHAMFER = 0.009;

// ── Helpers ─────────────────────────────────────────────────────────────────

const shapeFrom = (points: Point[]) => new Shape(points.map(([x, y]) => new Vector2(x, y)));
const pathFrom = (points: Point[]) => new Path(points.map(([x, y]) => new Vector2(x, y)));

function circle(r: number, segments: number, cx = 0, cy = 0): Point[] {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * TAU;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** An opening between two radii and two angles. */
function opening(r0: number, r1: number, a0: number, a1: number, seg = 10): Path {
  const at = (r: number, i: number): Point => {
    const a = a0 + ((a1 - a0) * i) / seg;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const points: Point[] = [];
  for (let i = 0; i <= seg; i++) points.push(at(r1, i));
  for (let i = seg; i >= 0; i--) points.push(at(r0, i));
  return pathFrom(points);
}

/** A flat outline made into a plate in the XY plane, centred on `z`, with a machined chamfer. */
function plate(shape: Shape, thickness: number, z = 0, chamfer = 0.004): BufferGeometry {
  const extruded = new ExtrudeGeometry(shape, {
    depth: thickness - chamfer * 2,
    bevelEnabled: true,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelOffset: -chamfer,
    bevelSegments: 1,
    curveSegments: 8,
  });
  const smooth = toCreasedNormals(extruded, 0.5);
  extruded.dispose();
  return smooth.translate(0, 0, z - thickness / 2 + chamfer);
}

/** A turned part from [radius, height] points, axis along Y, with crisp edges. */
function turned(profile2d: Point[], segments: number): BufferGeometry {
  // Faces point outwards only when the profile runs anticlockwise.
  const area = profile2d.reduce((sum, [x, y], i) => {
    const [nx, ny] = profile2d[(i + 1) % profile2d.length];
    return sum + x * ny - nx * y;
  }, 0);
  const profile = area < 0 ? [...profile2d].reverse() : profile2d;
  const e = 0.0006;
  const points: Vector2[] = [];
  profile.forEach(([x, y], i) => {
    const toward = (to: Point) => {
      const d = Math.hypot(to[0] - x, to[1] - y) || 1;
      return new Vector2(x + ((to[0] - x) / d) * e, y + ((to[1] - y) / d) * e);
    };
    if (i > 0) points.push(toward(profile[i - 1]));
    points.push(new Vector2(x, y));
    if (i < profile.length - 1) points.push(toward(profile[i + 1]));
  });
  return new LatheGeometry(points, segments);
}

const closed = (points: Point[]): Point[] => [...points, points[0]];

/** Turns a part made around Y so that it stands along Z. */
const alongZ = (g: BufferGeometry) => g.rotateX(Math.PI / 2);

/** Puts a part made around Y on a ring: standing outwards at `angle`, its foot at radius `r`. */
const onRing = (g: BufferGeometry, angle: number, r: number) => g.translate(0, r, 0).rotateZ(angle - Math.PI / 2);

function merge(parts: BufferGeometry[]): BufferGeometry {
  const flat = parts.map((g) => {
    if (!g.index) return g;
    const plain = g.toNonIndexed();
    g.dispose();
    return plain;
  });
  const merged = mergeGeometries(flat)!;
  for (const g of flat) g.dispose();
  return merged;
}

/** Repeats a part, turned about Y (before it is stood on a ring). */
function around(count: number, make: () => BufferGeometry, offset = 0) {
  return Array.from({ length: count }, (_, i) => make().rotateY(((i + offset) / count) * TAU));
}

// ── Rings ───────────────────────────────────────────────────────────────────

/** Where a ring carries something: bearings to the next ring in, or sockets for the one around it. */
type Side = "x" | "y";
const ANGLES: Record<Side, [number, number]> = { x: [0, Math.PI], y: [Math.PI / 2, -Math.PI / 2] };

/**
 * The band itself: polished edges, a channel outside for the engraved face and
 * one inside for the liner. The two halves are bolted together at four plates,
 * and a collar takes the pin of the ring around it.
 */
function ringBody(joint: "outer" | "middle" | "inner", sockets: Side | null, segments: number) {
  const { r, depth, half } = RING[joint];
  const i = r - depth;
  const band = turned(
    closed([
      [r - CHAMFER, -half],
      [r, -half + CHAMFER],
      [r, -half + LIP],
      [r - RECESS, -half + LIP],
      [r - RECESS, half - LIP],
      [r, half - LIP],
      [r, half - CHAMFER],
      [r - CHAMFER, half],
      [i + CHAMFER, half],
      [i, half - CHAMFER],
      [i, half - LIP],
      [i + RECESS, half - LIP],
      [i + RECESS, -half + LIP],
      [i, -half + LIP],
      [i, -half + CHAMFER],
      [i + CHAMFER, -half],
    ]),
    segments,
  );
  const parts = [alongZ(band)];

  // Joining plates, each with two cap screws.
  for (let k = 0; k < 4; k++) {
    const angle = Math.PI / 4 + (k * Math.PI) / 2;
    const w = 0.052;
    const block = new BoxGeometry(w * 2, depth + 0.012, half * 2 + 0.012).toNonIndexed();
    parts.push(onRing(block, angle, r - depth / 2));
    for (const side of [-1, 1]) {
      const screw = turned([[0, 0.016], [0.007, 0.016], [0.008, 0.012], [0.017, 0.012], [0.019, 0.009], [0.019, 0]], 12);
      parts.push(onRing(screw.translate(0, 0, side * half * 0.52), angle, r + 0.006));
    }
  }

  for (const angle of sockets ? ANGLES[sockets] : []) {
    const collar = turned([[0.03, 0.032], [0.052, 0.032], [0.056, 0.028], [0.06, 0.012], [0.074, 0.008], [0.074, -0.01]], 28);
    parts.push(onRing(collar, angle, r));
  }
  return merge(parts);
}

/** The engraved face, or the liner on the inside. UVs run round the ring. */
function ringSurface(joint: "outer" | "middle" | "inner", inside: boolean, segments: number) {
  const { r, depth, half } = RING[joint];
  const h = half - LIP;
  const radius = inside ? r - depth + RECESS - 0.0008 : r - RECESS + 0.0008;
  const profile = inside ? [new Vector2(radius, h), new Vector2(radius, -h)] : [new Vector2(radius, -h), new Vector2(radius, h)];
  return alongZ(new LatheGeometry(profile, segments));
}

/** The cage that holds the core: two rails, posts between them, and sockets. */
function cradleBody(segments: number) {
  const { r, depth, half } = RING.cradle;
  const parts: BufferGeometry[] = [];
  const i = r - depth;
  const c = 0.005;
  for (const z of [half - 0.017, -half + 0.017]) {
    const rail = turned(
      closed([[r - c, -0.017], [r, -0.017 + c], [r, 0.017 - c], [r - c, 0.017], [i + c, 0.017], [i, 0.017 - c], [i, -0.017 + c], [i + c, -0.017]]),
      segments,
    );
    parts.push(alongZ(rail).translate(0, 0, z));
  }
  for (let k = 0; k < 24; k++) {
    const a = ((k + 0.5) / 24) * TAU;
    const post = new CylinderGeometry(0.011, 0.011, half * 2 - 0.05, 8);
    parts.push(alongZ(post).translate((r - depth / 2) * Math.cos(a), (r - depth / 2) * Math.sin(a), 0));
  }
  for (const angle of ANGLES.x) {
    const block = new BoxGeometry(0.15, depth + 0.006, half * 2 + 0.008).toNonIndexed();
    parts.push(onRing(block, angle, r - depth / 2));
    const collar = turned([[0.026, 0.03], [0.044, 0.03], [0.048, 0.026], [0.052, 0.01], [0.062, 0.006], [0.062, -0.01]], 24);
    parts.push(onRing(collar, angle, r));
  }
  return merge(parts);
}

// ── Connectors ──────────────────────────────────────────────────────────────

/**
 * A bearing: flange with four screws, housing, cap, and the pin that reaches
 * through the ring into the next one. Made around Y, foot on the ring's face.
 */
function bearing(joint: "outer" | "middle" | "inner", gap: number, segments: number) {
  const { depth } = RING[joint];
  const s = joint === "outer" ? 1 : joint === "middle" ? 0.86 : 0.74;
  const p = (points: Point[]) => points.map(([x, y]): Point => [x * s, y]);
  const housing = turned(
    p([[0, 0.116], [0.034, 0.116], [0.038, 0.112], [0.038, 0.098], [0.074, 0.098], [0.08, 0.092], [0.08, 0.074], [0.096, 0.074], [0.102, 0.068], [0.102, 0.03], [0.108, 0.026], [0.142, 0.026], [0.148, 0.02], [0.148, -0.02], [0.02, -0.02]]),
    segments,
  );
  const screws = around(
    4,
    () =>
      turned([[0, 0.012], [0.006, 0.012], [0.007, 0.008], [0.013, 0.008], [0.013, 0]], 10).translate(0.126 * s, 0.026, 0),
    0.5,
  );
  const pin = turned([[0.024, -0.019], [0.024, -depth - gap - 0.03], [0.014, -depth - gap - 0.045], [0, -depth - gap - 0.045]], 20);
  const bronze = merge([
    turned(p([[0.08, 0.094], [0.09, 0.094], [0.094, 0.09], [0.094, 0.072], [0.08, 0.072]]), segments),
    turned([[0.024, -depth - 0.026], [0.044, -depth - 0.026], [0.05, -depth - 0.02], [0.05, -depth + 0.01]], 24),
    turned([[0.036 * s, 0.1], [0.05 * s, 0.1], [0.052 * s, 0.098], [0.052 * s, 0.09]], 24),
  ]);
  return { steel: merge([housing, pin, ...screws]), bronze };
}

/** The cable, the swivel it ends in, and the plumb spindle below. */
function suspension(segments: number) {
  const top = RING.outer.r;
  const steel = merge([
    new CylinderGeometry(0.0085, 0.0085, 9, 10).translate(0, top + 0.4 + 4.5, 0),
    turned([[0, top + 0.44], [0.014, top + 0.44], [0.02, top + 0.4], [0.02, top + 0.3], [0.05, top + 0.285], [0.056, top + 0.275], [0.056, top + 0.17], [0.044, top + 0.155], [0.03, top + 0.15], [0.03, top + 0.1]], segments),
    turned([[0.03, -top - 0.1], [0.03, -top - 0.15], [0.05, -top - 0.16], [0.05, -top - 0.2], [0.022, -top - 0.225], [0.012, -top - 0.3], [0.004, -top - 0.37], [0, -top - 0.38]], segments),
  ]);
  const bronze = merge([
    turned([[0.056, top + 0.24], [0.064, top + 0.24], [0.066, top + 0.236], [0.066, top + 0.212], [0.064, top + 0.208], [0.056, top + 0.208]], segments),
    turned([[0.05, -top - 0.172], [0.056, -top - 0.174], [0.056, -top - 0.186], [0.05, -top - 0.188]], segments),
  ]);
  return { steel, bronze };
}

/** A strut between cradle and core: a rod in a sleeve. Made around Y, foot on the core. */
function strut(segments: number) {
  const r0 = CORE_RADIUS;
  return {
    steel: merge([
      turned([[0.015, r0 - 0.01], [0.015, r0 + 0.09]], segments),
      turned([[0.015, r0 + 0.085], [0.032, r0 + 0.088], [0.036, r0 + 0.094], [0.036, r0 + 0.24], [0.045, r0 + 0.244], [0.045, r0 + 0.27], [0.024, r0 + 0.276], [0.024, r0 + 0.3], [0.018, r0 + 0.306], [0, r0 + 0.306]], segments),
    ]),
    bronze: merge([
      turned([[0.036, r0 + 0.108], [0.041, r0 + 0.11], [0.041, r0 + 0.128], [0.036, r0 + 0.13]], segments),
      turned([[0.015, r0 + 0.012], [0.026, r0 + 0.012], [0.026, r0 + 0.026], [0.015, r0 + 0.026]], segments),
    ]),
  };
}

// ── Core ────────────────────────────────────────────────────────────────────

const BELT_HALF = 0.046;

/** The steel belt the two glass halves close against. */
function belt(segments: number) {
  const r = GLASS_RADIUS;
  const band = turned(
    closed([[r + 0.05, -0.03], [r + 0.05, 0.03], [r + 0.042, 0.038], [r + 0.016, 0.038], [r + 0.01, BELT_HALF], [r - 0.02, BELT_HALF], [r - 0.026, 0.04], [r - 0.026, -0.04], [r - 0.02, -BELT_HALF], [r + 0.01, -BELT_HALF], [r + 0.016, -0.038], [r + 0.042, -0.038]]),
    segments,
  );
  const lugs = Array.from({ length: 12 }, (_, k) => {
    const lug = new BoxGeometry(0.05, 0.016, 0.05).toNonIndexed();
    return onRing(lug, ((k + 0.5) / 12) * TAU, r + 0.054);
  });
  return merge([alongZ(band), ...lugs]);
}

const GLASS_EDGE = Math.acos(BELT_HALF / GLASS_RADIUS);

function glassHalf(detail: number) {
  return alongZ(new SphereGeometry(GLASS_RADIUS, Math.round(72 * detail), Math.round(28 * detail), 0, TAU, 0.1, GLASS_EDGE - 0.1));
}

/** The frame of one glass half: rim, four ribs and the cap that takes the axle. */
function glassFrame(segments: number) {
  const r = GLASS_RADIUS;
  const parts: BufferGeometry[] = [
    alongZ(turned(closed([[r - 0.012, BELT_HALF], [r + 0.008, BELT_HALF], [r + 0.008, BELT_HALF + 0.012], [r - 0.012, BELT_HALF + 0.012]]), segments)),
    alongZ(turned([[0.024, r + 0.05], [0.05, r + 0.05], [0.056, r + 0.044], [0.056, r + 0.024], [0.09, r + 0.016], [0.1, r + 0.006], [0.1, r - 0.012]], 40)),
  ];
  // Each strip runs from the rim over the pole to the other side.
  const profile: Point[] = closed([[r + 0.002, -0.012], [r + 0.012, -0.009], [r + 0.012, 0.009], [r + 0.002, 0.012]]);
  for (let k = 0; k < 2; k++) {
    const strip = new LatheGeometry(
      profile.map(([x, y]) => new Vector2(x, y)),
      Math.round(segments / 2),
      -GLASS_EDGE,
      GLASS_EDGE * 2,
    );
    parts.push(strip.rotateZ(Math.PI / 4 + (k * Math.PI) / 2));
  }
  return merge(parts);
}

/** Two decks carried by six posts: the fixed structure inside the glass. */
function decks(segments: number) {
  const parts: BufferGeometry[] = [];
  for (const [z, r] of [[0.135, 0.515], [-0.135, 0.515], [0.262, 0.44], [-0.262, 0.44]] as const) {
    const disc = shapeFrom(circle(r, segments));
    disc.holes.push(pathFrom(circle(0.12, 32)));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + (z > 0 ? 0 : TAU / 12);
      disc.holes.push(opening(r * 0.52, r * 0.8, a + 0.16, a + TAU / 6 - 0.16));
    }
    parts.push(plate(disc, 0.016, z, 0.003));
  }
  for (let k = 0; k < 6; k++) {
    const a = ((k + 0.5) / 6) * TAU;
    const post = alongZ(turned([[0, 0.31], [0.014, 0.31], [0.017, 0.306], [0.017, 0.27], [0.011, 0.27], [0.011, -0.27], [0.017, -0.27], [0.017, -0.306], [0.014, -0.31], [0, -0.31]], 12));
    parts.push(post.translate(0.4 * Math.cos(a), 0.4 * Math.sin(a), 0));
  }
  return merge(parts);
}

/** The flywheel: a heavy rim on five spokes. */
function rotor(segments: number) {
  const wheel = shapeFrom(circle(0.36, segments));
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU;
    wheel.holes.push(opening(0.12, 0.3, a + 0.14, a + TAU / 5 - 0.14));
  }
  wheel.holes.push(pathFrom(circle(0.062, 28)));
  const rim = turned(
    closed([[0.47, -0.05], [0.478, -0.042], [0.478, -0.014], [0.468, -0.01], [0.468, 0.01], [0.478, 0.014], [0.478, 0.042], [0.47, 0.05], [0.365, 0.05], [0.355, 0.04], [0.355, -0.04], [0.365, -0.05]]),
    segments,
  );
  return merge([plate(wheel, 0.03, 0, 0.004), alongZ(rim)]);
}

/** Two glowing rings either side of the flywheel, seen through the openings of the decks. */
function filament(segments: number) {
  return merge([0.092, -0.092].map((z) => new TorusGeometry(0.335, 0.0065, 8, segments).translate(0, 0, z)));
}

/** Balance weights screwed into the flywheel's rim. */
function rotorWeights() {
  return merge(
    Array.from({ length: 10 }, (_, k) => {
      const a = (k / 10) * TAU;
      const weight = alongZ(turned([[0, 0.058], [0.02, 0.058], [0.024, 0.054], [0.024, -0.054], [0.02, -0.058], [0, -0.058]], 16));
      return weight.translate(0.415 * Math.cos(a), 0.415 * Math.sin(a), 0);
    }),
  );
}

function gear(teeth: number, thickness: number, z: number, spokes: number) {
  const outline = shapeFrom(gearOutline(teeth));
  const r = pitchRadius(teeth);
  outline.holes.push(pathFrom(circle(spokes ? 0.016 : 0.022, 20)));
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * TAU;
    outline.holes.push(opening(r * 0.34, r * 0.74, a + 0.2, a + TAU / spokes - 0.2, 6));
  }
  return plate(outline, thickness, z, 0.0025);
}

export const GEAR_Z = 0.335;

function axleTip() {
  return alongZ(turned([[0, 0.05], [0.01, 0.05], [0.026, 0.026], [0.03, 0.02], [0.03, -0.012], [0.022, -0.016]], 24));
}

/** Box positions for the blocks on the lower decks, and the lit slots between them. */
export function coreBlocks() {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const blocks: Matrix4[] = [];
  const slots: Matrix4[] = [];
  const put = (list: Matrix4[], x: number, y: number, z: number, sx: number, sy: number, sz: number, turnBy: number) =>
    list.push(new Matrix4().makeRotationZ(turnBy).scale(new Vector3(sx, sy, sz)).setPosition(x, y, z));

  // A grid of blocks behind the flywheel, mirrored through the axle.
  const pitch = 0.108;
  for (let gx = -3; gx <= 3; gx++) {
    for (let gy = 0; gy <= 3; gy++) {
      if (gy === 0 && gx <= 0) continue;
      const x = gx * pitch;
      const y = gy * pitch;
      const reach = Math.hypot(Math.abs(x) + pitch / 2, y + pitch / 2);
      if (reach > 0.43 || Math.hypot(x, y) < 0.1) continue;
      const room = Math.sqrt(0.555 ** 2 - reach ** 2) - 0.275;
      const height = Math.max(0.03, room * (0.45 + random() * 0.55));
      const sx = pitch * (random() > 0.6 ? 0.94 : 0.78);
      const sy = pitch * (random() > 0.6 ? 0.94 : 0.78);
      for (const sign of [1, -1]) {
        put(blocks, sign * x, sign * y, -0.27 - height / 2, sx, sy, height, 0);
        if (height > 0.075) put(slots, sign * x, sign * y, -0.27 - height * 0.62, sx + 0.004, sy + 0.004, 0.009, 0);
      }
    }
  }

  // Drawers round the edge between the decks: regular, apart from a few left out.
  for (const z of [0.2, -0.2]) {
    for (let k = 0; k < 24; k++) {
      if (random() < 0.24) continue;
      const a = ((k + 0.5) / 24) * TAU;
      const depth = 0.05 + random() * 0.05;
      const r = 0.435 - depth / 2;
      put(blocks, r * Math.cos(a), r * Math.sin(a), z, depth, 0.082, 0.1, a);
      if (random() < 0.42) put(slots, 0.436 * Math.cos(a), 0.436 * Math.sin(a), z + 0.02, 0.004, 0.05, 0.012, a);
    }
  }
  return { blocks, slots };
}

// ── The platform below ──────────────────────────────────────────────────────

function platform(segments: number) {
  return turned(
    [[0, 0], [1.02, 0], [1.03, -0.012], [1.05, -0.012], [1.06, 0], [1.34, 0], [1.352, -0.008], [1.356, -0.075], [1.375, -0.085], [1.62, -0.085], [1.632, -0.093], [1.636, -0.15], [1.6, -0.16]],
    segments,
  );
}

// ── All of it ───────────────────────────────────────────────────────────────

function assemble(detail: number) {
  const ring = Math.round(144 * detail);
  const small = Math.max(18, Math.round(34 * detail));
  const gap = (a: "outer" | "middle" | "inner", b: "middle" | "inner" | "cradle") => RING[a].r - RING[a].depth - RING[b].r;
  return {
    outerRing: () => ({
      outerBody: ringBody("outer", null, ring),
      outerFace: ringSurface("outer", false, ring),
      outerLiner: ringSurface("outer", true, ring),
    }),
    middleRing: () => ({
      middleBody: ringBody("middle", "x", ring),
      middleFace: ringSurface("middle", false, ring),
      middleLiner: ringSurface("middle", true, ring),
    }),
    innerRing: () => ({
      innerBody: ringBody("inner", "y", ring),
      innerFace: ringSurface("inner", false, ring),
      innerLiner: ringSurface("inner", true, ring),
    }),
    cradle: () => ({
      cradleBody: cradleBody(ring),
    }),
    connectors: () => {
      const outer = bearing("outer", gap("outer", "middle"), small);
      const middle = bearing("middle", gap("middle", "inner"), small);
      const inner = bearing("inner", gap("inner", "cradle"), small);
      const hanger = suspension(small);
      const link = strut(Math.max(12, Math.round(24 * detail)));
      return {
        outerBearing: outer.steel,
        outerBushing: outer.bronze,
        middleBearing: middle.steel,
        middleBushing: middle.bronze,
        innerBearing: inner.steel,
        innerBushing: inner.bronze,
        hanger: hanger.steel,
        hangerTrim: hanger.bronze,
        strut: link.steel,
        strutTrim: link.bronze,
      };
    },
    core: () => ({
      belt: belt(Math.round(128 * detail)),
      glass: glassHalf(detail),
      glassFrame: glassFrame(Math.round(96 * detail)),
    }),
    decks: () => ({ decks: decks(Math.round(72 * detail)) }),
    flywheel: () => ({
      rotor: rotor(Math.round(96 * detail)),
      rotorWeights: rotorWeights(),
      filament: filament(Math.round(96 * detail)),
    }),
    details: () => ({
      pinion: gear(TEETH.pinion, 0.06, GEAR_Z, 0),
      wheel: gear(TEETH.wheel, 0.026, GEAR_Z, 4),
      wheelPost: alongZ(turned([[0, 0.375], [0.012, 0.375], [0.024, 0.366], [0.024, 0.354], [0.015, 0.35], [0.015, 0.26]], 16)),
      lamp: alongZ(new CylinderGeometry(0.05, 0.05, 0.5, 28)),
      block: new BoxGeometry(1, 1, 1),
      axle: alongZ(new CylinderGeometry(0.021, 0.021, 1, 24)),
      axleTip: axleTip(),
      platform: platform(ring),
      platformLight: turned([[1.0485, -0.0085], [1.0315, -0.0085]], ring),
    }),
  };
}

/** Builds a little at a time with a pause in between, so the page never stalls. */
export function* buildGeometries(detail: number) {
  const steps = assemble(detail);
  const outerRing = steps.outerRing();
  yield;
  const middleRing = steps.middleRing();
  yield;
  const innerRing = steps.innerRing();
  yield;
  const cradle = steps.cradle();
  yield;
  const connectors = steps.connectors();
  yield;
  const core = steps.core();
  yield;
  const inside = steps.decks();
  yield;
  const flywheel = steps.flywheel();
  yield;
  return { ...outerRing, ...middleRing, ...innerRing, ...cradle, ...connectors, ...core, ...inside, ...flywheel, ...steps.details() };
}

type Built<T> = T extends Generator<unknown, infer R> ? R : never;
export type GeometrySet = Built<ReturnType<typeof buildGeometries>>;
