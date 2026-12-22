import { MathUtils, Quaternion, Vector3 } from "three";

/**
 * The movement of the gyroscope as plain arithmetic. Every position follows
 * from three things: the clock, how far the object is taken apart, and the
 * lean towards the pointer. Nothing is accumulated part by part, so putting it
 * back together returns every part to exactly where it was.
 *
 * It is a real gimbal. Each ring hangs on bearings in the ring around it and
 * can only turn about that one line: outer about the vertical cable, middle
 * about the outer ring's horizontal bearings, and so on inwards.
 */

export const JOINTS = ["outer", "middle", "inner", "cradle"] as const;
export type Joint = (typeof JOINTS)[number];

const UP = new Vector3(0, 1, 0);
const SIDE = new Vector3(1, 0, 0);
const AXIS = new Vector3(0, 0, 1);

/**
 * For each ring: its bearing line, starting angle, speed (rad/s) and how much
 * it follows the pointer. Speeds add up inwards, so they are lower than they look.
 */
const JOINT: Record<Joint, { about: Vector3; rest: number; rate: number; follow: number }> = {
  outer: { about: UP, rest: 0.52, rate: 0.029, follow: 0.25 },
  middle: { about: SIDE, rest: 1.28, rate: -0.039, follow: 0.55 },
  inner: { about: UP, rest: 1.18, rate: 0.047, follow: 0.85 },
  cradle: { about: SIDE, rest: -1.42, rate: -0.034, follow: 1.25 },
};

/** Turning speed of the flywheel, in rad/s. */
const ROTOR_RATE = 0.42;
/** While apart, the rings rock gently about the axis instead of turning on their bearings. */
const ROCK = { angle: 0.14, rate: 0.32 };

/** How far each part travels along the axis, and when it sets off (0 to 1). */
export const TRAVEL = {
  outer: { to: 2.5, from: 0.2 },
  inner: { to: 1.36, from: 0.3 },
  core: { to: 0, from: 0 },
  cradle: { to: -1.24, from: 0.3 },
  middle: { to: -2.36, from: 0.2 },
} as const;

/** How far the two glass halves open. */
const GLASS_TRAVEL = 0.46;
/** Half the length of the axle, closed and open. */
const AXLE = { closed: 0.89, open: 3.05 };

const window01 = (from: number, to: number, x: number) => MathUtils.smootherstep(x, from, to);

export interface Placement {
  position: Vector3;
  quaternion: Quaternion;
}

export interface MotionFrame {
  outer: Placement;
  middle: Placement;
  inner: Placement;
  cradle: Placement;
  /** The core keeps its place: only its orientation changes. */
  core: Placement;
  /** Bearings back out of their sockets before anything slides: 0 seated, 1 free. */
  release: number;
  /** Distance each glass half has moved. */
  glass: number;
  /** Half the length of the axle. */
  axle: number;
  rotor: number;
}

const placement = (): Placement => ({ position: new Vector3(), quaternion: new Quaternion() });

export function createMotionFrame(): MotionFrame {
  return {
    outer: placement(),
    middle: placement(),
    inner: placement(),
    cradle: placement(),
    core: placement(),
    release: 0,
    glass: 0,
    axle: AXLE.closed,
    rotor: 0,
  };
}

const chain = new Quaternion();
const turn = new Quaternion();
const LEVEL = new Quaternion();

export interface MotionInput {
  /** Seconds the gimbal has been turning. Stops while the object is apart. */
  clock: number;
  /** Seconds the flywheel has been turning. Never stops. */
  running: number;
  /** 0 assembled, 1 apart. */
  explode: number;
  /** The pointer, -1 to 1 on both axes. */
  lean: { x: number; y: number };
  /** How far the middle ring, and all it carries, has been tipped by hand, in radians. */
  tip: number;
}

/** Fills `frame` with where everything is. */
export function solveMotion(frame: MotionFrame, { clock, running, explode, lean, tip }: MotionInput) {
  // Loosen the bearings, bring the rings into line, slide them apart, open the glass.
  const align = window01(0.06, 0.6, explode);
  frame.release = window01(0, 0.3, explode);

  chain.identity();
  for (const [i, joint] of JOINTS.entries()) {
    const { about, rest, rate, follow } = JOINT[joint];
    const byHand = joint === "middle" ? tip : 0;
    const angle = rest + rate * clock + byHand + (about === UP ? lean.x : lean.y) * follow * 0.19;
    chain.multiply(turn.setFromAxisAngle(about, angle));
    const { position, quaternion } = frame[joint];
    quaternion.copy(chain).slerp(LEVEL, align);
    // Always along the ring's own axis, so whatever is inside passes through its bore.
    const { to, from } = TRAVEL[joint];
    position.copy(AXIS).applyQuaternion(quaternion).multiplyScalar(to * window01(from, 1, explode));
    quaternion.multiply(turn.setFromAxisAngle(AXIS, ROCK.angle * align * Math.sin(ROCK.rate * running + i * 1.7)));
  }
  frame.core.quaternion.copy(frame.cradle.quaternion);

  frame.glass = GLASS_TRAVEL * window01(0.5, 1, explode);
  frame.axle = MathUtils.lerp(AXLE.closed, AXLE.open, window01(0.3, 1, explode));
  frame.rotor = running * ROTOR_RATE;
}

/**
 * Follows a goal like a damped spring: soft start, soft landing, no overshoot,
 * and it can be turned round half-way without a jolt. Ends exactly on the goal.
 */
export class Follower {
  speed = 0;

  constructor(public value: number) {}

  snap(value: number) {
    this.value = value;
    this.speed = 0;
  }

  /** `time` is roughly how long it lags behind, in seconds. Returns true while still on the way. */
  step(goal: number, dt: number, time: number, maxSpeed = Number.POSITIVE_INFINITY) {
    if (this.value === goal && this.speed === 0) return false;
    const omega = 2 / time;
    const x = omega * dt;
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const reach = maxSpeed * time;
    const change = MathUtils.clamp(this.value - goal, -reach, reach);
    const drive = (this.speed + omega * change) * dt;
    this.speed = (this.speed - omega * drive) * decay;
    this.value = this.value - change + (change + drive) * decay;
    if (Math.abs(this.value - goal) < 1e-4 && Math.abs(this.speed) < 1e-3) this.snap(goal);
    return true;
  }
}
