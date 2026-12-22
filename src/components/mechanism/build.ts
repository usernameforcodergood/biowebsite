import {
  type BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  CustomBlending,
  DataTexture,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  Path,
  RepeatWrapping,
  RGBAFormat,
  RingGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TorusGeometry,
  Vector2,
  ZeroFactor,
} from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import {
  CARRIER_RADIUS,
  CRANK_ANGLE,
  CRANK_RADIUS,
  gearOutline,
  PLANET_COUNT,
  pitchRadius,
  type Point,
  TEETH,
} from "./gears";
import type { PartId } from "./parts";

/**
 * Builds every part of the mechanism from code: no model files, no texture
 * downloads. Each part is a group with its own materials, so one can be lit
 * while the others are dimmed.
 */

export interface Quality {
  /** Curve resolution: 1 on desktop, lower on phones. */
  detail: number;
  dialTexture: number;
  anisotropy: number;
}

export interface Mechanism {
  root: Group;
  parts: Record<PartId, Group>;
  /** Moving pieces, turned every frame from solveTrain(). */
  moving: { ring: Group; carrier: Group; planets: Group[]; crank: Group; discs: Group; arborRod: Mesh };
  materials: Record<PartId, Array<MeshStandardMaterial | MeshPhysicalMaterial>>;
}

const TAU = Math.PI * 2;

// ── Small geometry helpers ──────────────────────────────────────────────────

function shapeFrom(points: Point[]) {
  return new Shape(points.map(([x, y]) => new Vector2(x, y)));
}

function pathFrom(points: Point[]) {
  return new Path(points.map(([x, y]) => new Vector2(x, y)));
}

function circle(r: number, segments: number, cx = 0, cy = 0): Point[] {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * TAU;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** A window between two radii and two angles, with rounded corners. */
function windowPath(r0: number, r1: number, a0: number, a1: number, corner: number, seg = 14): Path {
  const p = new Path();
  const c0 = corner / r0;
  const c1 = corner / r1;
  const at = (r: number, a: number): Point => [r * Math.cos(a), r * Math.sin(a)];
  p.moveTo(...at(r1, a0 + c1));
  for (let i = 1; i <= seg; i++) p.lineTo(...at(r1, a0 + c1 + ((a1 - a0 - 2 * c1) * i) / seg));
  p.quadraticCurveTo(...at(r1, a1), ...at(r1 - corner, a1));
  p.lineTo(...at(r0 + corner, a1));
  p.quadraticCurveTo(...at(r0, a1), ...at(r0, a1 - c0));
  for (let i = 1; i <= seg; i++) p.lineTo(...at(r0, a1 - c0 - ((a1 - a0 - 2 * c0) * i) / seg));
  p.quadraticCurveTo(...at(r0, a0), ...at(r0 + corner, a0));
  p.lineTo(...at(r1 - corner, a0));
  p.quadraticCurveTo(...at(r1, a0), ...at(r1, a0 + c1));
  return p;
}

/**
 * Extrudes a flat outline into a plate lying on the ground plane, with a fine
 * machined chamfer, smooth curved walls and texture coordinates centred on
 * the part (so turned-metal textures line up with its axis).
 */
function plate(shape: Shape, thickness: number, uvRadius: number, chamfer = 0.006): BufferGeometry {
  const extruded = new ExtrudeGeometry(shape, {
    depth: thickness - chamfer * 2,
    bevelEnabled: true,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelOffset: -chamfer,
    bevelSegments: 1,
    curveSegments: 10,
  });
  const uv = extruded.attributes.uv;
  const pos = extruded.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, pos.getX(i) / (2 * uvRadius) + 0.5, pos.getY(i) / (2 * uvRadius) + 0.5);
  }
  const smooth = toCreasedNormals(extruded, 0.5);
  extruded.dispose();
  smooth.translate(0, 0, chamfer);
  smooth.rotateX(-Math.PI / 2);
  return smooth;
}

/** A turned part from a profile of [radius, height] points, keeping its edges crisp. */
function turned(points2d: Point[], segments: number): BufferGeometry {
  // Faces point outwards only when the profile runs anticlockwise.
  const area = points2d.reduce((sum, [x, y], i) => {
    const [nx, ny] = points2d[(i + 1) % points2d.length];
    return sum + x * ny - nx * y;
  }, 0);
  const profile = area < 0 ? [...points2d].reverse() : points2d;
  const e = 0.0008;
  const points: Vector2[] = [];
  profile.forEach(([x, y], i) => {
    const prev = profile[i - 1];
    const next = profile[i + 1];
    const toward = (to: Point) => {
      const d = Math.hypot(to[0] - x, to[1] - y) || 1;
      return new Vector2(x + ((to[0] - x) / d) * e, y + ((to[1] - y) / d) * e);
    };
    if (prev) points.push(toward(prev));
    points.push(new Vector2(x, y));
    if (next) points.push(toward(next));
  });
  return new LatheGeometry(points, segments);
}

// ── Textures, drawn on the fly ──────────────────────────────────────────────

/** Direction map for turned metal: the highlight stretches out from the centre. */
function radialDirectionTexture(): Texture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const a = Math.atan2(y - size / 2 + 0.5, x - size / 2 + 0.5);
      const i = (y * size + x) * 4;
      data[i] = Math.round((Math.cos(a) * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((Math.sin(a) * 0.5 + 0.5) * 255);
      data[i + 2] = 255;
      data[i + 3] = 255;
    }
  }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.magFilter = LinearFilter;
  t.minFilter = LinearFilter;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** Fine concentric tool marks, used for roughness and relief. */
function turnedTexture(size: number, anisotropy: number): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgb(150 150 150)";
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let r = 1; r < size * 0.72; r += 0.8) {
    const v = Math.round(120 + random() * 110);
    ctx.strokeStyle = `rgb(${v} ${v} ${v} / 0.5)`;
    ctx.lineWidth = 0.6 + random();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, TAU);
    ctx.stroke();
  }
  const t = new CanvasTexture(canvas);
  t.anisotropy = anisotropy;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

/** Outer and inner radius of the engraved ring. */
const DIAL = { outer: 1.55, inner: 1.31 };

/**
 * The engraved ring: 360 divisions, like the front dial of the Antikythera
 * mechanism, and the six engineering areas named in Greek (interface, logic,
 * languages, data, infrastructure, tools).
 */
const DIAL_WORDS = ["ΔΙΕΠΑΦΗ", "ΛΟΓΙΚΗ", "ΓΛΩΣΣΕΣ", "ΔΕΔΟΜΕΝΑ", "ΥΠΟΔΟΜΗ", "ΕΡΓΑΛΕΙΑ"];

function dialTexture(size: number, anisotropy: number, fontFamily: string): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const unit = size / 2 / DIAL.outer;
  ctx.fillStyle = "#1b1d1f";
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);

  const engraved = "#ddd6c8";
  ctx.strokeStyle = engraved;
  for (let i = 0; i < 360; i++) {
    const major = i % 30 === 0;
    const middle = i % 5 === 0;
    ctx.save();
    ctx.rotate((i * Math.PI) / 180);
    ctx.globalAlpha = major ? 1 : middle ? 0.8 : 0.45;
    ctx.lineWidth = unit * (major ? 0.011 : 0.0045);
    ctx.beginPath();
    ctx.moveTo(0, -unit * (DIAL.outer - 0.022));
    ctx.lineTo(0, -unit * (DIAL.outer - (major ? 0.1 : middle ? 0.07 : 0.05)));
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = unit * 0.004;
  ctx.beginPath();
  ctx.arc(0, 0, unit * (DIAL.inner + 0.02), 0, TAU);
  ctx.stroke();

  ctx.globalAlpha = 0.92;
  ctx.fillStyle = engraved;
  ctx.font = `600 ${unit * 0.072}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const radius = unit * (DIAL.inner + 0.082);
  DIAL_WORDS.forEach((word, i) => {
    const letters = [...word];
    const step = (unit * 0.082) / radius;
    letters.forEach((letter, j) => {
      ctx.save();
      ctx.rotate((i / DIAL_WORDS.length) * TAU + (j - (letters.length - 1) / 2) * step);
      ctx.fillText(letter, 0, -radius);
      ctx.restore();
    });
  });

  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

// ── The mechanism ───────────────────────────────────────────────────────────

/** Eight letters, eight bits each: the holes in the memory discs spell this. */
const DISC_WORD = "NIKOLAOS";

/**
 * Generator, so the caller can pause between parts and never hold the main
 * thread for long.
 */
export function* buildMechanism(q: Quality, fontFamily: string): Generator<void, Mechanism> {
  const ringSegments = Math.round(160 * q.detail);
  const smallSegments = Math.round(40 * q.detail);

  const direction = radialDirectionTexture();
  const marks = turnedTexture(q.detail < 1 ? 512 : 1024, q.anisotropy);
  yield;

  const materials = { dial: [], gears: [], arbor: [], discs: [], plate: [], crank: [] } as Mechanism["materials"];
  const parts = {} as Record<PartId, Group>;
  const root = new Group();
  for (const id of Object.keys(materials) as PartId[]) {
    parts[id] = new Group();
    root.add(parts[id]);
  }

  /** Metal with concentric tool marks; the highlight sweeps round as it turns. */
  const metal = (part: PartId, color: number, roughness: number, isTurned = true) => {
    const m = new MeshPhysicalMaterial({
      color,
      metalness: 1,
      roughness,
      ...(isTurned && {
        anisotropy: 0.75,
        anisotropyMap: direction,
        roughnessMap: marks,
        bumpMap: marks,
        bumpScale: 0.25,
      }),
    });
    materials[part].push(m);
    return m;
  };

  const add = (parent: Group, geometry: BufferGeometry, material: MeshStandardMaterial, y = 0, shadow = true) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.y = y;
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };

  // ── Base plate: infrastructure ──
  {
    const g = parts.plate;
    const body = metal("plate", 0x5d6063, 0.46);
    const rim = metal("plate", 0x7a7d80, 0.34, false);
    const shape = shapeFrom(circle(1.5, ringSegments));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.09;
      shape.holes.push(windowPath(0.62, 1.24, a, a + TAU / 6 - 0.18, 0.06));
    }
    shape.holes.push(pathFrom(circle(0.11, smallSegments)));
    add(g, plate(shape, 0.1, 1.5, 0.012), body, -0.34);
    add(
      g,
      turned([[1.36, -0.24], [1.36, -0.21], [1.375, -0.195], [1.485, -0.195], [1.5, -0.21], [1.5, -0.24]], ringSegments),
      rim,
    );
    const post = turned([[0, 0.1], [0.03, 0.1], [0.034, 0.096], [0.034, -0.2], [0.05, -0.2], [0.05, -0.24]], 20);
    const screw = turned([[0, 0.022], [0.034, 0.022], [0.042, 0.014], [0.042, 0]], 24);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + TAU / 12 + 0.2;
      const p = add(g, post, rim);
      p.position.set(1.43 * Math.cos(a), 0, -1.43 * Math.sin(a));
      const s = add(g, screw, rim, -0.24);
      s.position.x = 0.45 * Math.cos(a);
      s.position.z = -0.45 * Math.sin(a);
    }
  }
  yield;

  // ── Memory discs: databases ──
  const discs = new Group();
  {
    parts.discs.add(discs);
    const face = metal("discs", 0x64676a, 0.4);
    const hub = metal("discs", 0x55585b, 0.36, false);
    const shape = shapeFrom(circle(1.02, ringSegments));
    shape.holes.push(pathFrom(circle(0.2, smallSegments)));
    const columns = DISC_WORD.length * 2;
    for (let c = 0; c < columns; c++) {
      const code = DISC_WORD.charCodeAt(c % DISC_WORD.length);
      const a = (c / columns) * TAU;
      for (let bit = 0; bit < 8; bit++) {
        if (!((code >> bit) & 1)) continue;
        const r = 0.44 + bit * 0.068;
        shape.holes.push(pathFrom(circle(0.021, 10, r * Math.cos(a), r * Math.sin(a))));
      }
    }
    const disc = plate(shape, 0.016, 1.02, 0.003);
    for (let i = 0; i < 3; i++) {
      const mesh = add(discs, disc, face, -0.17 + i * 0.056);
      mesh.rotation.y = i * 0.13;
    }
    add(discs, turned([[0.2, 0.0], [0.27, 0.0], [0.28, -0.01], [0.28, -0.18], [0.2, -0.18]], smallSegments), hub);
  }
  yield;

  // ── Gear train: backend ──
  const ring = new Group();
  const carrier = new Group();
  const planets: Group[] = [];
  {
    const g = parts.gears;
    const dark = metal("gears", 0x74777a, 0.36);
    const bronze = metal("gears", 0xc58a55, 0.26);
    const steel = metal("gears", 0xe2e2df, 0.24);
    const bridge = metal("gears", 0x63666a, 0.34, false);

    const ringShape = shapeFrom(gearOutline(TEETH.ringOuter));
    // The hole is cut half a tooth round, so a tooth (not a gap) sits at angle 0.
    const half = Math.PI / TEETH.ringInner;
    ringShape.holes.push(
      pathFrom(
        gearOutline(TEETH.ringInner, { internal: true }).map(([x, y]) => [
          x * Math.cos(half) - y * Math.sin(half),
          x * Math.sin(half) + y * Math.cos(half),
        ]),
      ),
    );
    add(ring, plate(ringShape, 0.08, 1.32, 0.005), dark, 0.03);
    g.add(ring);
    yield;

    const planetShape = shapeFrom(gearOutline(TEETH.planet, { steps: 5 }));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      planetShape.holes.push(windowPath(0.115, 0.255, a + 0.14, a + TAU / 5 - 0.14, 0.022, 8));
    }
    planetShape.holes.push(pathFrom(circle(0.035, 20)));
    const planetGeometry = plate(planetShape, 0.07, 0.36, 0.005);
    const boss = turned([[0.036, 0.022], [0.07, 0.022], [0.078, 0.014], [0.078, 0]], 32);
    for (let k = 0; k < PLANET_COUNT; k++) {
      const p = new Group();
      add(p, planetGeometry, bronze, 0.035);
      add(p, boss, steel, 0.105);
      planets.push(p);
      g.add(p);
    }
    yield;

    const sunShape = shapeFrom(gearOutline(TEETH.sun, { steps: 5 }));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      sunShape.holes.push(windowPath(0.2, 0.36, a + 0.1, a + TAU / 6 - 0.1, 0.022, 8));
    }
    sunShape.holes.push(pathFrom(circle(0.1, 28)));
    add(g, plate(sunShape, 0.07, 0.47, 0.005), steel, 0.035);

    // The carrier: three arms holding the planets, which also turns the pointer.
    const arm = 0.055;
    const hub = 0.17;
    const outline: Point[] = [];
    for (let k = 0; k < PLANET_COUNT; k++) {
      const a = (k / PLANET_COUNT) * TAU;
      const spread = Math.asin(arm / hub);
      const place = (x: number, y: number): Point => [
        x * Math.cos(a) - y * Math.sin(a),
        x * Math.sin(a) + y * Math.cos(a),
      ];
      const reach = Math.sqrt(0.1 ** 2 - arm ** 2);
      outline.push(place(hub * Math.cos(spread), -arm), place(CARRIER_RADIUS - reach, -arm));
      const start = -Math.PI + Math.asin(arm / 0.1);
      for (let i = 0; i <= 18; i++) {
        const t = start + ((-2 * start) * i) / 18;
        outline.push(place(CARRIER_RADIUS + 0.1 * Math.cos(t), 0.1 * Math.sin(t)));
      }
      outline.push(place(hub * Math.cos(spread), arm));
      for (let i = 1; i < 8; i++) {
        const t = spread + ((TAU / PLANET_COUNT - 2 * spread) * i) / 8;
        outline.push(place(hub * Math.cos(t), hub * Math.sin(t)));
      }
    }
    add(carrier, plate(shapeFrom(outline), 0.034, 1, 0.006), bridge, 0.142);

    const setting = new TorusGeometry(0.052, 0.011, 10, 36).rotateX(Math.PI / 2);
    const jewel = new SphereGeometry(0.043, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1);
    const glass = new MeshPhysicalMaterial({
      color: 0x4f8f7b,
      roughness: 0.06,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      emissive: 0x2c6152,
      emissiveIntensity: 0.55,
    });
    materials.gears.push(glass);
    for (let k = 0; k < PLANET_COUNT; k++) {
      const a = (k / PLANET_COUNT) * TAU;
      const x = CARRIER_RADIUS * Math.cos(a);
      const z = -CARRIER_RADIUS * Math.sin(a);
      add(carrier, setting, bronze, 0.178).position.set(x, 0.178, z);
      add(carrier, jewel, glass, 0.176).position.set(x, 0.176, z);
    }
    g.add(carrier);
  }
  yield;

  // ── Dial: frontend ──
  const pointer = new Group();
  {
    const g = parts.dial;
    const casing = metal("dial", 0x53565a, 0.34, false);
    const lip = metal("dial", 0xa6a8a9, 0.2, false);
    const bronze = metal("dial", 0xd09a62, 0.24, false);

    const flutes = 180;
    const fluted: Point[] = [];
    for (let i = 0; i < flutes * 6; i++) {
      const a = (i / (flutes * 6)) * TAU;
      const r = 1.625 - 0.009 * Math.abs(Math.sin((a * flutes) / 2)) ** 0.8;
      fluted.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    const wall = shapeFrom(fluted);
    wall.holes.push(pathFrom(circle(DIAL.inner, ringSegments)));
    add(g, plate(wall, 0.11, 1.62, 0.008), casing, 0.1);

    // Polished lip and the slope that leads the eye down to the engraving.
    add(
      g,
      turned([[1.612, 0.205], [1.606, 0.232], [1.59, 0.245], [1.572, 0.242], [1.55, 0.216]], ringSegments),
      lip,
    );

    const engraving = new MeshStandardMaterial({
      map: dialTexture(q.dialTexture, q.anisotropy, fontFamily),
      metalness: 0.2,
      roughness: 0.62,
    });
    materials.dial.push(engraving);
    add(g, new RingGeometry(DIAL.inner, DIAL.outer, ringSegments, 1).rotateX(-Math.PI / 2), engraving, 0.2145);
    add(
      g,
      turned([[1.31, 0.216], [1.302, 0.222], [1.292, 0.216], [1.288, 0.1]], ringSegments),
      lip,
    );

    // The pointer, driven by the carrier.
    const hand = new Shape();
    hand.moveTo(-0.34, -0.026);
    hand.lineTo(-0.34, 0.026);
    hand.lineTo(-0.1, 0.02);
    hand.absarc(0, 0, 0.1, Math.PI - 0.2, 0.2, true);
    hand.lineTo(1.24, 0.005);
    hand.lineTo(1.27, 0);
    hand.lineTo(1.24, -0.005);
    hand.absarc(0, 0, 0.1, -0.2, -Math.PI + 0.2, true);
    hand.lineTo(-0.34, -0.026);
    add(pointer, plate(hand, 0.016, 1, 0.003), bronze, 0.232);
    add(pointer, turned([[0, 0.04], [0.03, 0.038], [0.052, 0.024], [0.06, 0.01], [0.06, 0]], 40), lip, 0.246);
    g.add(pointer);

    // The crystal only adds reflections: it never darkens what is under it.
    const crystal = new MeshPhysicalMaterial({
      color: 0x000000,
      roughness: 0.04,
      metalness: 0,
      ior: 1.6,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneFactor,
      blendSrcAlpha: ZeroFactor,
      blendDstAlpha: OneFactor,
    });
    const capRadius = 6.4;
    const capAngle = Math.asin(1.56 / capRadius);
    const dome = new SphereGeometry(capRadius, Math.round(72 * q.detail), 12, 0, TAU, 0, capAngle);
    add(g, dome, crystal, 0.235 - capRadius * Math.cos(capAngle), false).renderOrder = 2;
  }
  yield;

  // ── Arbor: languages ──
  const arborRod = (() => {
    const g = parts.arbor;
    const polished = metal("arbor", 0xd6d7d6, 0.16, false);
    const collar = metal("arbor", 0xc58a55, 0.26, false);
    const rod = add(g, new CylinderGeometry(0.052, 0.052, 1, 40), polished);
    add(
      g,
      turned(
        [[0.054, -0.36], [0.085, -0.36], [0.095, -0.35], [0.095, -0.3], [0.085, -0.29], [0.054, -0.29]],
        36,
      ),
      collar,
    );
    add(g, turned([[0.054, 0.035], [0.098, 0.035], [0.098, 0.12], [0.09, 0.128], [0.054, 0.128]], 36), collar);
    return rod;
  })();
  yield;

  // ── Crank: tools ──
  const crank = new Group();
  {
    const steel = metal("crank", 0xb4b6b6, 0.24);
    const dark = metal("crank", 0x5c5f62, 0.3, false);
    const bronze = metal("crank", 0xc58a55, 0.26, false);
    const pinion = shapeFrom(gearOutline(TEETH.crank, { steps: 5 }));
    pinion.holes.push(pathFrom(circle(0.04, 20)));
    add(crank, plate(pinion, 0.08, pitchRadius(TEETH.crank) + 0.03, 0.005), steel, 0.02);
    add(crank, turned([[0, 0.36], [0.034, 0.36], [0.04, 0.354], [0.04, -0.08], [0, -0.08]], 28), dark);

    const lever = new Shape();
    lever.absarc(0, 0, 0.082, Math.PI / 2, (Math.PI * 3) / 2, false);
    lever.lineTo(0.36, -0.045);
    lever.absarc(0.36, 0, 0.045, -Math.PI / 2, Math.PI / 2, false);
    lever.lineTo(0, 0.082);
    add(crank, plate(lever, 0.034, 0.4, 0.007), dark, 0.3);
    add(crank, turned([[0, 0.026], [0.036, 0.026], [0.048, 0.016], [0.048, 0]], 28), bronze, 0.334);
    const handle = add(
      crank,
      turned(
        [[0, 0.235], [0.03, 0.232], [0.05, 0.215], [0.058, 0.18], [0.05, 0.09], [0.034, 0.04], [0.036, 0.012], [0.036, 0]],
        32,
      ),
      bronze,
      0.334,
    );
    handle.position.x = 0.36;
    parts.crank.add(crank);
    crank.position.set(CRANK_RADIUS * Math.cos(CRANK_ANGLE), 0, -CRANK_RADIUS * Math.sin(CRANK_ANGLE));
  }

  // The pointer turns with the carrier but belongs to the dial.
  carrier.userData.pointer = pointer;

  return { root, parts, moving: { ring, carrier, planets, crank, discs, arborRod }, materials };
}
