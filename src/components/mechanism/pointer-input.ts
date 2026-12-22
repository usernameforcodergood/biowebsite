import type { MechanismScene } from "./scene";
import { mechanismStore } from "./store";

type PointerTarget = Pick<MechanismScene, "setLean" | "covers" | "grab" | "dragBy" | "letGo">;

/** Radians for every pixel dragged. */
const TURN = 0.0065;

/**
 * Pointer input. A mouse makes the object lean towards it, and mouse, pen or
 * finger can take hold of it and turn it. Assembled, it has to be grabbed on
 * the object itself; while it is being explored, anywhere around it will do.
 * The arrow keys do the same from the explore button. A finger moving up or
 * down still scrolls the page (`touch-action` on the surface).
 */
export function listenToPointer(target: () => PointerTarget | null, signal: AbortSignal) {
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "touch") target()?.setLean((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      },
      { passive: true, signal },
    );
    document.documentElement.addEventListener("pointerleave", () => target()?.setLean(0, 0), { signal });
  }

  const surface = document.querySelector<HTMLElement>("[data-mechanism-surface]");
  const canTake = (e: PointerEvent) => mechanismStore.get().exploring || target()?.covers(e.clientX, e.clientY) === true;
  let from: { id: number; x: number; y: number } | null = null;
  surface?.addEventListener(
    "pointerdown",
    (e) => {
      if (from || e.button !== 0 || !canTake(e)) return;
      from = { id: e.pointerId, x: e.clientX, y: e.clientY };
      surface.setPointerCapture(e.pointerId);
      surface.toggleAttribute("data-dragging", true);
      target()?.grab();
    },
    { signal },
  );
  surface?.addEventListener(
    "pointermove",
    (e) => {
      if (!from) {
        surface.toggleAttribute("data-over", canTake(e));
        return;
      }
      if (from.id !== e.pointerId) return;
      target()?.dragBy((e.clientX - from.x) * TURN, (e.clientY - from.y) * TURN);
      from.x = e.clientX;
      from.y = e.clientY;
    },
    { signal },
  );
  const end = (e: PointerEvent) => {
    if (from?.id !== e.pointerId) return;
    from = null;
    surface?.toggleAttribute("data-dragging", false);
    target()?.letGo();
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) surface?.addEventListener(type, end, { signal });

  document.addEventListener(
    "keydown",
    (e) => {
      if (!mechanismStore.get().exploring) return;
      if (e.key === "Escape") return mechanismStore.set({ exploring: false });
      if (!(e.target instanceof Element) || !e.target.closest("[data-mechanism-control]")) return;
      const step = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.14], ArrowDown: [0, 0.14] }[e.key];
      if (!step) return;
      e.preventDefault();
      target()?.dragBy(step[0], step[1]);
    },
    { signal },
  );
}
