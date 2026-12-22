"use client";

import { useEffect, useRef } from "react";
import { PART_LABELS } from "@/content/engineering";
import type { PartId } from "./parts";
import { listenToPointer } from "./pointer-input";
import type { MechanismScene } from "./scene";
import { direct, measurePage, type PageLayout } from "./scroll-animation-controller";
import { mechanismStore, useMechanismState } from "./store";

const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Asks quietly, on a spare canvas: no WebGL, or only a slow software version, means stills. */
function hasWebGL() {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

/** Resolves once the page has loaded and the browser has a quiet moment. */
function whenIdle() {
  return new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 200);
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
  });
}

/** Resolves when the visitor asks to explore the object. */
function whenAsked(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (mechanismStore.get().exploring) return resolve();
    const stop = mechanismStore.subscribe(() => {
      if (!mechanismStore.get().exploring) return;
      stop();
      resolve();
    });
    signal.addEventListener("abort", stop);
  });
}

/**
 * The live mechanism: one canvas fixed behind the page, seen through the two
 * sections that have no background of their own (the first screen and
 * Engineering). Each of them holds a square marked `data-stage` with a still
 * image; the canvas draws the object in exactly the same place, then the
 * stills fade out. If WebGL is missing, the stills simply stay.
 *
 * With reduced motion or data saving the stills stay too, and the live object
 * is only fetched if the visitor asks to explore it.
 */
export function MechanismStage() {
  const holderRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const { ready } = useMechanismState();

  useEffect(() => {
    const holder = holderRef.current!;
    const label = labelRef.current!;
    const cleanup = new AbortController();
    const { signal } = cleanup;
    const calm = prefersLessMotion();
    let scene: MechanismScene | null = null;
    let layout: PageLayout | null = null;
    let reading: PartId | null = null;
    let zone: "hero" | "section" | null = null;
    let wasExploring = false;
    let handUntil = 0;
    let queued = 0;

    function setReading(next: PartId | null) {
      if (next === reading) return;
      reading = next;
      for (const part of layout?.parts ?? []) part.element.toggleAttribute("data-active", part.id === next);
      scene?.highlight(next);
      label.textContent = next ? PART_LABELS[next] : "";
      label.toggleAttribute("data-shown", next !== null);
    }

    function update() {
      queued = 0;
      if (!layout) return;
      const { exploring } = mechanismStore.get();
      const next = direct(layout, exploring);
      holder.dataset.zone = next.zone ?? "section";
      setReading(next.reading);

      if (scene) {
        const entering = next.zone !== zone;
        // Turned by hand on the first screen, it is as it should be again in the next section.
        if (entering) scene.putBack(true);
        zone = next.zone;
        if (exploring !== wasExploring) {
          // Opening and closing take their time, whatever the scroll does meanwhile.
          handUntil = performance.now() + 3200;
          scene.putBack();
          wasExploring = exploring;
        }
        if (next.frame && next.pose) {
          scene.setFrame(next.frame);
          scene.setPose(next.pose, entering ? "snap" : performance.now() < handUntil ? "mechanism" : "scroll");
        }
        scene.setVisible(zone !== null && !document.hidden);
      }
      // Out of sight, it puts itself back together.
      if (next.zone !== "hero" && exploring) mechanismStore.set({ exploring: false });
    }

    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };

    function measure() {
      layout = measurePage();
      scene?.resize(holder.clientWidth, holder.clientHeight);
      update();
    }

    addEventListener("scroll", schedule, { passive: true, signal });
    document.addEventListener("visibilitychange", schedule, { signal });
    signal.addEventListener("abort", mechanismStore.subscribe(schedule));
    const resizes = new ResizeObserver(measure);
    resizes.observe(document.body);
    addEventListener("resize", measure, { signal });
    measure();
    listenToPointer(() => scene, signal);

    (async () => {
      if (!hasWebGL()) return;
      await whenIdle();
      if (signal.aborted) return;
      mechanismStore.set({ available: true });
      if (calm || savesData()) await whenAsked(signal);
      if (signal.aborted) return;
      mechanismStore.set({ building: true });

      // A fresh canvas every time: one that has been released can't be used again.
      const canvas = document.createElement("canvas");
      try {
        const family = getComputedStyle(document.documentElement).getPropertyValue("--font-commissioner").trim();
        const [{ createMechanismScene }] = await Promise.all([
          import("./scene"),
          document.fonts.load(`600 40px ${family}`).catch(() => undefined),
        ]);
        if (signal.aborted) return;
        holder.prepend(canvas);
        const compact = innerWidth < 768;
        const created = await createMechanismScene(canvas, {
          compact,
          calm,
          fontFamily: family,
          maxPixelRatio: compact ? 2 : 1.75,
          width: holder.clientWidth,
          height: holder.clientHeight,
        });
        if (signal.aborted) return created.dispose();
        scene = created;
        canvas.addEventListener("webglcontextlost", () => {
          scene?.setVisible(false);
          mechanismStore.set({ ready: false, available: false, exploring: false });
        });
        let frames = 0;
        scene.onFrame(() => {
          // Swap only once the object has really been drawn.
          if (++frames === (calm ? 1 : 3)) mechanismStore.set({ ready: true, building: false });
          if (!reading || !scene) return;
          // All names line up in one column; the leader lines make up the difference.
          const { x, y } = scene.locate(reading);
          const reach = x - scene.locate("outer").x + 14;
          label.style.setProperty("--reach", `${Math.max(14, reach).toFixed(1)}px`);
          label.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        });
        measure();
      } catch {
        // No usable WebGL after all: the still images are already in place.
        canvas.remove();
        mechanismStore.set({ available: false, building: false, exploring: false });
      }
    })();

    return () => {
      cleanup.abort();
      resizes.disconnect();
      cancelAnimationFrame(queued);
      scene?.dispose();
      holder.querySelector("canvas")?.remove();
      mechanismStore.set({ available: false, building: false, ready: false, exploring: false });
    };
  }, []);

  return (
    <div
      ref={holderRef}
      className="mechanism pointer-events-none fixed inset-x-0 top-0 h-lvh print:hidden"
      data-live={ready || undefined}
      aria-hidden
    >
      <div ref={labelRef} className="mechanism-label" />
    </div>
  );
}
