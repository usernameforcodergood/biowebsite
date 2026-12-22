/** Frames per second while something is under way, and while it only drifts. */
const LIVELY = 60;
const IDLE = 30;
/** A frame that took longer than this, in milliseconds, came late. */
const LATE = 26;

interface LoopOptions {
  /** Draws one frame. Returns true while something is still under way. */
  draw(seconds: number): boolean;
  /** Called when the device can't keep up. Returns false once nothing more can be given up. */
  easeOff(): boolean;
  /** Keeps going when nothing is under way, for the idle movement. */
  restless: boolean;
}

/**
 * Decides when to draw. The idle movement is so slow that half the frames do,
 * which halves the work for as long as somebody reads the page; the full rate
 * comes back the moment anything happens. Fast screens are not driven faster
 * than the eye needs, and a device that falls behind is given less to do.
 */
export class RenderLoop {
  private request = 0;
  private running = false;
  private awake = false;
  private lively = false;
  private top = LIVELY;
  private lastTick = 0;
  private lastDraw = 0;
  private late = 0;

  constructor(private readonly options: LoopOptions) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTick = 0;
    this.wake();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.request);
    this.request = 0;
  }

  /** Something changed: draw at the next opportunity. */
  wake() {
    this.awake = true;
    if (this.running && !this.request) this.request = requestAnimationFrame(this.tick);
  }

  private readonly tick = (time: number) => {
    this.request = 0;
    if (!this.running) return;
    const eased = this.watch(time);
    const pace = this.awake || this.lively ? this.top : Math.min(IDLE, this.top);
    // A little early is on time: screens don't tick at exactly these rates.
    if (eased || time - this.lastDraw >= 1000 / pace - 4) {
      this.lastDraw = time;
      this.awake = false;
      this.lively = this.options.draw(time / 1000);
    }
    if (this.lively || this.awake || this.options.restless) this.request = requestAnimationFrame(this.tick);
    else this.lastTick = 0;
  };

  /** Counts late frames. Once there are too many, asks for less work. */
  private watch(time: number) {
    const gap = this.lastTick ? time - this.lastTick : 0;
    this.lastTick = time;
    if (gap > LATE && gap < 200) this.late++;
    else this.late = Math.max(0, this.late - 0.5);
    if (this.late < 24) return false;
    this.late = 0;
    if (this.options.easeOff()) return true;
    this.top = IDLE;
    return false;
  }
}
