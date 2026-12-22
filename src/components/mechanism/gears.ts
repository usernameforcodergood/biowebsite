/**
 * Gear mathematics for the mechanism. No rendering code in here: tooth
 * profiles are plain points, and the motion is plain arithmetic.
 *
 * The train is a planetary set. Turning the crank drives the outer ring; the
 * ring rolls three planets around a fixed sun, and their carrier turns the
 * pointer on the dial.
 */

export const TEETH = {
  crank: 16,
  ringOuter: 104,
  ringInner: 90,
  planet: 27,
  sun: 36,
} as const;

export const PLANET_COUNT = 3;

/** Size of one tooth. Every gear shares it, which is what lets them mesh. */
export const MODULE = 1.12 / (TEETH.ringInner / 2);

export const pitchRadius = (teeth: number) => (MODULE * teeth) / 2;

/** Distance from the axis to each planet's centre. */
export const CARRIER_RADIUS = pitchRadius(TEETH.sun) + pitchRadius(TEETH.planet);

/** Distance from the axis to the crank's pinion. */
export const CRANK_RADIUS = pitchRadius(TEETH.ringOuter) + pitchRadius(TEETH.crank);

/** Where the crank sits around the rim, in radians. */
export const CRANK_ANGLE = 0.34;

/** Turns of the crank for one turn of the pointer: 6.5 × 1.4 = 9.1. */
export const CRANK_TURNS_PER_POINTER_TURN =
  (TEETH.ringOuter / TEETH.crank) * ((TEETH.sun + TEETH.ringInner) / TEETH.ringInner);

const PRESSURE_ANGLE = (20 * Math.PI) / 180;
const involute = (a: number) => Math.tan(a) - a;

export type Point = [x: number, y: number];

/**
 * Outline of an involute gear, tooth 0 centred on angle 0. For an internal
 * ring the same outline is cut out as a hole, with the clearance moved from
 * the root to the tip.
 */
export function gearOutline(teeth: number, { internal = false, steps = 4 } = {}): Point[] {
  const r = pitchRadius(teeth);
  const base = r * Math.cos(PRESSURE_ANGLE);
  const tip = r + MODULE * (internal ? 1.2 : 1);
  const root = r - MODULE * (internal ? 1 : 1.2);
  const backlash = (internal ? 1 : -1) * 0.012 * (MODULE / r);

  /** Half the angular width of a tooth at radius rho. */
  const halfWidth = (rho: number) => {
    const alpha = rho > base ? Math.acos(base / rho) : 0;
    return Math.PI / (2 * teeth) + involute(PRESSURE_ANGLE) - involute(alpha) + backlash;
  };

  const radii = Array.from({ length: steps }, (_, i) => root + ((tip - root) * i) / (steps - 1));
  const points: Point[] = [];
  const add = (rho: number, a: number) => points.push([rho * Math.cos(a), rho * Math.sin(a)]);

  for (let t = 0; t < teeth; t++) {
    const centre = (t * 2 * Math.PI) / teeth;
    for (const rho of radii) add(rho, centre - halfWidth(rho));
    for (const rho of [...radii].reverse()) add(rho, centre + halfWidth(rho));
  }
  return points;
}

export interface TrainAngles {
  crank: number;
  ring: number;
  sun: number;
  carrier: number;
  planets: number[];
}

/**
 * Every angle in the train for a given crank angle. Positions are solved from
 * the mesh condition (a tooth on one gear must face a gap on the other), so
 * the teeth stay engaged at any angle instead of drifting.
 */
export function solveTrain(crank: number): TrainAngles {
  const { sun: S, planet: P, ringInner: R, ringOuter, crank: C } = TEETH;

  // Crank pinion ↔ outer teeth of the ring, meeting at CRANK_ANGLE.
  const ring = CRANK_ANGLE - ((C * (crank - CRANK_ANGLE - Math.PI)) / ringOuter + Math.PI / ringOuter);

  // The sun is fixed to the arbor.
  const sun = 0;
  const carrier = (S * sun + R * ring - Math.PI * (P - 2)) / (S + R);

  const planets = Array.from({ length: PLANET_COUNT }, (_, k) => {
    const at = carrier + (k * 2 * Math.PI) / PLANET_COUNT;
    return at + Math.PI - Math.PI / P + (S / P) * (at - sun);
  });

  return { crank, ring, sun, carrier, planets };
}
