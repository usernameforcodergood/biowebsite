/**
 * The six parts of the mechanism, shared by the 3D scene (what to move and
 * light) and the engineering section (what each part stands for).
 */
export const PART_IDS = ["dial", "gears", "arbor", "discs", "plate", "crank"] as const;

export type PartId = (typeof PART_IDS)[number];

/** How the object is held: angles in radians, `explode` from 0 (closed) to 1 (apart). */
export interface Pose {
  tilt: number;
  yaw: number;
  roll: number;
  explode: number;
  scale: number;
}

export const POSES = {
  /** The first screen: closed, face towards the visitor. */
  hero: { tilt: 0.98, yaw: 0, roll: -0.16, explode: 0, scale: 1.1 },
  /** Where the first screen ends as it scrolls away: tipping over and opening. */
  heroEnd: { tilt: 0.62, yaw: -0.45, roll: -0.1, explode: 0.42, scale: 1 },
  /** The engineering section: taken apart along its axis. */
  apart: { tilt: 0.44, yaw: -0.92, roll: -0.05, explode: 1, scale: 0.84 },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
