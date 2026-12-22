import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import { CORE_RADIUS, RING } from "./geometry";
import { createMotionFrame, Follower, solveMotion } from "./motion";
import { PART_IDS, type PartId, type Pose, POSES } from "./parts";

/**
 * How quickly the object follows a new pose: `scroll` keeps up with the page,
 * `mechanism` takes its time (opening and closing by hand), `snap` is at once.
 */
export type Pace = "scroll" | "mechanism" | "snap";

const POSE_KEYS = Object.keys(POSES.hero) as Array<keyof Pose>;
const RIGHT = new Vector3(1, 0, 0);

const HAND_KEYS = ["yaw", "tip", "tilt"] as const;
/**
 * How it feels in the hand. `grip`: how much of the hand's movement it takes on.
 * `lag` and `coast`: seconds to follow, and to come to rest once let go.
 * `limit`: rad/s it can't be turned faster than.
 *
 * Assembled it is a heavy instrument that takes its time, however hard it is
 * pulled. Taken apart, the pieces are there to be looked at and turn easily.
 */
const HEAVY = { grip: 0.5, lag: 0.45, coast: 1, limit: 0.5 };
const LIGHT = { grip: 1, lag: 0.12, coast: 0.8, limit: 5 };
/** How far the hand can get ahead of the heavy object, in radians. */
const LEAD = 0.5;
/** Seconds for a step with the arrow keys, and for turning back. */
const STEP = 0.3;
const BACK = 0.95;

/** Where the edge of each part is, for its label: distance along the axis and from it, loosened bearings included. */
const EDGE: Record<PartId, { along: number; out: number }> = {
  outer: { along: 0, out: RING.outer.r + 0.46 },
  inner: { along: 0, out: RING.inner.r },
  axle: { along: 0.95, out: 0.03 },
  core: { along: 0, out: CORE_RADIUS },
  cradle: { along: 0, out: RING.cradle.r + 0.12 },
  middle: { along: 0, out: RING.middle.r + 0.44 },
};

/**
 * Turns what the visitor does (scroll, pointer, drag, the explore button) into
 * smooth movement. Plain state, no React: the scene reads it once a frame, so
 * nothing re-renders while the object moves.
 */
export class InteractionController {
  /** Where every part is, inside the object. */
  readonly frame = createMotionFrame();
  /** The object as a whole. */
  readonly position = new Vector3();
  readonly quaternion = new Quaternion();
  /** Brightness of each part: 1 normal, less while another one is being read about. */
  readonly levels = Object.fromEntries(PART_IDS.map((id) => [id, 1])) as Record<PartId, number>;
  readonly lean = { x: 0, y: 0 };

  private readonly eased = Object.fromEntries(POSE_KEYS.map((key) => [key, new Follower(POSES.hero[key])])) as Record<
    keyof Pose,
    Follower
  >;
  private goal: Pose = { ...POSES.hero };
  private pace: Pace = "snap";
  private readonly leanGoal = { x: 0, y: 0 };
  /**
   * What the hand has done. Assembled, the object keeps to its bearings: `yaw`
   * turns it on its cable and `tip` turns the middle ring in the outer one.
   * Apart, nothing holds it, so `tilt` tips the whole picture instead.
   */
  private readonly hand = { yaw: new Follower(0), tip: new Follower(0), tilt: new Follower(0) };
  private readonly handGoal = { yaw: 0, tip: 0, tilt: 0 };
  /** How closely the object follows the hand, in seconds. */
  private handTime = STEP;
  private feel = LIGHT;
  private held = false;
  private active: PartId | null = null;
  private clock = 0;
  private running = 0;
  /** Speed of the idle movement, 0 to 1. */
  private idle = 0;
  /** Seconds to hold still at first, while the still image fades out over the live object. */
  private hold = 1.2;
  private readonly euler = new Euler(0, 0, 0, "ZXY");
  private readonly spare = new Quaternion();
  private readonly point = new Vector3();

  /** `calm`: no idle movement, no following the pointer, no easing (reduced motion). */
  constructor(private readonly calm: boolean) {
    this.solve();
  }

  get scale() {
    return this.eased.scale.value;
  }

  /** The lean included, so the cable stays in line with what hangs from it. */
  get tilt() {
    return this.eased.tilt.value + this.lean.y * 0.055;
  }

  /** The cable and the platform: 1 in place, 0 withdrawn. */
  get setting() {
    return this.eased.setting.value;
  }

  get explode() {
    return this.eased.explode.value;
  }

  setPose(pose: Pose, pace: Pace) {
    this.goal = pose;
    this.pace = this.calm ? "snap" : pace;
    if (this.pace === "snap") for (const key of POSE_KEYS) this.eased[key].snap(pose[key]);
  }

  /** The pointer, -1 to 1 on both axes. */
  setLean(x: number, y: number) {
    // In the hand it goes where the hand goes, and nowhere else.
    if (this.calm || this.held) return;
    this.leanGoal.x = x;
    this.leanGoal.y = y;
  }

  /** Whether a point, in scene units, is on the assembled object. */
  covers(x: number, y: number) {
    if (this.hold > 0) return false;
    return Math.hypot(x - this.position.x, y - this.position.y) < (RING.outer.r + 0.16) * this.scale;
  }

  /** Takes hold of the object. Whatever it was doing, it stops. */
  grab() {
    this.held = true;
    this.feel = this.goal.explode > 0 ? LIGHT : HEAVY;
    this.handTime = this.feel.lag;
    for (const key of HAND_KEYS) this.handGoal[key] = this.hand[key].value;
  }

  /** Turns the object by hand, in radians. */
  dragBy(across: number, down: number) {
    if (!this.held) {
      this.handTime = STEP;
      this.feel = LIGHT;
    }
    const { yaw, tip } = this.hand;
    const { grip } = this.feel;
    if (this.goal.explode > 0) {
      this.handGoal.yaw += across * grip;
      this.handGoal.tilt = MathUtils.clamp(this.handGoal.tilt + down * grip, -0.75, 0.75);
    } else {
      // Seen from behind, the bearings run the other way: the near side still follows the hand.
      const bearing = this.point.copy(RIGHT).applyQuaternion(this.frame.outer.quaternion).applyQuaternion(this.quaternion);
      const near = bearing.x < 0 ? -1 : 1;
      this.handGoal.yaw = MathUtils.clamp(this.handGoal.yaw + across * grip, yaw.value - LEAD, yaw.value + LEAD);
      this.handGoal.tip = MathUtils.clamp(this.handGoal.tip + down * grip * near, tip.value - LEAD, tip.value + LEAD);
    }
  }

  /** Lets go: it keeps the turn it was given and coasts to a stop. */
  letGo() {
    if (!this.held) return;
    this.held = false;
    const { coast, limit } = this.feel;
    this.handTime = coast;
    for (const key of HAND_KEYS) {
      const { value, speed } = this.hand[key];
      this.handGoal[key] = value + MathUtils.clamp(speed, -limit, limit) * coast * 0.6;
    }
    this.handGoal.tilt = MathUtils.clamp(this.handGoal.tilt, -0.75, 0.75);
  }

  /** Undoes everything done by hand. It turns back the short way, or at once. */
  putBack(atOnce = false) {
    this.held = false;
    this.handTime = BACK;
    this.feel = LIGHT;
    for (const key of HAND_KEYS) {
      const follower = this.hand[key];
      follower.value -= Math.round(follower.value / (Math.PI * 2)) * Math.PI * 2;
      this.handGoal[key] = 0;
      if (atOnce) follower.snap(0);
    }
  }

  highlight(part: PartId | null) {
    this.active = part;
  }

  /** Moves everything on by `dt` seconds. Returns true while something is under way, the idle movement aside. */
  advance(dt: number) {
    let moving = this.held && !this.calm;
    if (this.pace !== "snap") {
      const byHand = this.pace === "mechanism";
      for (const key of POSE_KEYS) {
        const step =
          key === "explode" && byHand
            ? this.eased[key].step(this.goal[key], dt, 0.5, 0.52)
            : this.eased[key].step(this.goal[key], dt, byHand ? 0.95 : 0.26);
        moving = step || moving;
      }
    }

    for (const key of HAND_KEYS) {
      if (this.calm) this.hand[key].snap(this.handGoal[key]);
      else moving = this.hand[key].step(this.handGoal[key], dt, this.handTime, this.feel.limit) || moving;
    }

    const follow = 1 - Math.exp(-dt * 3.2);
    this.lean.x += (this.leanGoal.x - this.lean.x) * follow;
    this.lean.y += (this.leanGoal.y - this.lean.y) * follow;
    if (Math.hypot(this.leanGoal.x - this.lean.x, this.leanGoal.y - this.lean.y) > 0.01) moving = true;

    for (const id of PART_IDS) {
      const goal = this.active === null ? 1 : this.active === id ? 1.2 : 0.3;
      const change = (goal - this.levels[id]) * (this.calm ? 1 : 1 - Math.exp(-dt * 7));
      this.levels[id] += change;
      if (Math.abs(change) > 0.001) moving = true;
    }

    // The gimbal stands still while it is apart, so it closes the way it opened, and while it is held.
    const idleGoal = this.held || this.goal.explode > 0 || this.eased.explode.value > 0 ? 0 : 1;
    this.idle += (idleGoal - this.idle) * (1 - Math.exp(-dt * (idleGoal ? 1.2 : 9)));
    if (this.hold > 0) {
      this.hold -= dt;
      this.idle = 0;
    } else if (!this.calm) {
      this.clock += dt * this.idle;
      this.running += dt;
    }

    this.solve();
    return moving;
  }

  private solve() {
    const { eased, lean, hand, euler } = this;
    solveMotion(this.frame, {
      clock: this.clock,
      running: this.running,
      explode: eased.explode.value,
      lean,
      tip: hand.tip.value,
    });
    euler.set(this.tilt, eased.yaw.value + lean.x * 0.12, eased.roll.value);
    this.quaternion
      .setFromAxisAngle(RIGHT, hand.tilt.value)
      // About the line of the cable, which leans with the object.
      .multiply(this.spare.setFromAxisAngle(this.point.set(0, Math.cos(this.tilt), Math.sin(this.tilt)), hand.yaw.value))
      .multiply(this.spare.setFromEuler(euler));
    this.position.set(eased.x.value, eased.y.value, 0);
  }

  /** The left edge of a part in scene units, as seen from the camera. */
  edgeOf(part: PartId): Vector3 {
    const { along, out } = EDGE[part];
    const p = this.point.set(0, 0, along);
    if (part !== "axle" && part !== "core") p.copy(this.frame[part].position);
    p.applyQuaternion(this.quaternion).multiplyScalar(this.scale).add(this.position);
    p.x -= out * this.scale;
    return p;
  }
}
