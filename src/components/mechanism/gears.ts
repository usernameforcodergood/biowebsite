/**
 * Gear mathematics for the small train inside the core. No rendering code in
 * here: tooth profiles are plain points, and the motion is plain arithmetic.
 *
 * A pinion on the axle drives two wheels, one on either side of it.
 */

export const TEETH = { pinion: 14, wheel: 24 } as const;

/** Distance between the axle and each wheel. */
export const WHEEL_DISTANCE = 0.222;

/** Size of one tooth. Every gear shares it, which is what lets them mesh. */
export const MODULE = (2 * WHEEL_DISTANCE) / (TEETH.pinion + TEETH.wheel);

export const pitchRadius = (teeth: number) => (MODULE * teeth) / 2;

const PRESSURE_ANGLE = (20 * Math.PI) / 180;
const involute = (a: number) => Math.tan(a) - a;

export type Point = [x: number, y: number];

/** Outline of an involute gear, tooth 0 centred on angle 0. */
export function gearOutline(teeth: number, steps = 3): Point[] {
  const r = pitchRadius(teeth);
  const base = r * Math.cos(PRESSURE_ANGLE);
  const tip = r + MODULE;
  const root = r - MODULE * 1.2;
  const backlash = 0.012 * (MODULE / r);

  /** Half the angular width of a tooth at radius rho. */
  const halfWidth = (rho: number) => {
    const alpha = rho > base ? Math.acos(base / rho) : 0;
    return Math.PI / (2 * teeth) + involute(PRESSURE_ANGLE) - involute(alpha) - backlash;
  };

  const points: Point[] = [];
  const put = (rho: number, angle: number) => points.push([rho * Math.cos(angle), rho * Math.sin(angle)]);
  const start = Math.max(base, root);
  for (let i = 0; i < teeth; i++) {
    const centre = (i / teeth) * Math.PI * 2;
    put(root, centre - halfWidth(start));
    for (let s = 0; s <= steps; s++) {
      const rho = start + ((tip - start) * s) / steps;
      put(rho, centre - halfWidth(rho));
    }
    for (let s = steps; s >= 0; s--) {
      const rho = start + ((tip - start) * s) / steps;
      put(rho, centre + halfWidth(rho));
    }
    put(root, centre + halfWidth(start));
  }
  return points;
}

/**
 * Angle of a wheel standing at angle `at` around the pinion: a tooth of one
 * always faces a gap of the other.
 */
export function wheelAngle(pinion: number, at: number) {
  const ratio = TEETH.pinion / TEETH.wheel;
  return at + Math.PI + Math.PI / TEETH.wheel - (pinion - at) * ratio;
}
