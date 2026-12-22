/**
 * The six parts of the gyroscope, shared by the 3D scene (what to move and
 * light) and the engineering section (what each part stands for). Listed in
 * the order they stand along the axis when the object is taken apart.
 *
 * No three.js in here: this file is part of the page's first download.
 */
export const PART_IDS = ["outer", "inner", "axle", "core", "cradle", "middle"] as const;

export type PartId = (typeof PART_IDS)[number];

/** How the object is held. Angles in radians, distances in scene units. */
export interface Pose {
  /** Seen from slightly above (positive) or below. */
  tilt: number;
  yaw: number;
  /** Turns the whole picture: 0 keeps the axis level, a quarter turn stands it up. */
  roll: number;
  /** 0 assembled, 1 taken apart. */
  explode: number;
  scale: number;
  x: number;
  y: number;
  /** The platform and the cable: 1 in place, 0 withdrawn. */
  setting: number;
}

export const POSES = {
  /** The first screen: assembled, hanging from its cable. */
  hero: { tilt: 0.09, yaw: 0, roll: 0, explode: 0, scale: 0.9, x: 0, y: 0.26, setting: 1 },
  /** Where the first screen ends: turned away, smaller, moving aside for the work. */
  heroEnd: { tilt: 0.3, yaw: 0.8, roll: 0, explode: 0, scale: 0.74, x: 1.5, y: 0.5, setting: 0 },
  /** "Explore mechanism" on a wide screen: apart along a level axis. */
  explore: { tilt: 0.12, yaw: 0.98, roll: 0, explode: 1, scale: 0.72, x: -0.1, y: 0.1, setting: 1 },
  /** The same on a tall screen, where the axis runs from corner to corner. */
  exploreTall: { tilt: 0.12, yaw: 0.95, roll: 1.08, explode: 1, scale: 0.6, x: 0, y: 0.2, setting: 1 },
  /** The engineering section: the axis stands upright, one part above the other. */
  apart: { tilt: 0, yaw: 1.13, roll: Math.PI / 2, explode: 1, scale: 0.66, x: 0.08, y: -0.08, setting: 0 },
  /** The picture in the case study: the exploded view on its own. */
  study: { tilt: 0.12, yaw: 0.98, roll: 0, explode: 1, scale: 0.78, x: -0.12, y: 0.02, setting: 0 },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const pose = { ...a };
  for (const key of Object.keys(a) as Array<keyof Pose>) pose[key] = a[key] + (b[key] - a[key]) * t;
  return pose;
}

/**
 * The still images show more than the square the object is framed in, so that
 * nothing is cut off at its edge. `.mechanism-still` in globals.css has the
 * same number.
 */
export const BLEED = 1.36;
