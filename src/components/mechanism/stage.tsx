"use client";

import { useEffect, useRef, useState } from "react";
import { PART_LABELS } from "@/content/engineering";
import { type PartId, type Pose, POSES } from "./parts";
import type { MechanismScene } from "./scene";

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const ease = (t: number) => t * t * (3 - 2 * t);

function between(a: Pose, b: Pose, t: number): Pose {
  const mix = (key: keyof Pose) => a[key] + (b[key] - a[key]) * t;
  return { tilt: mix("tilt"), yaw: mix("yaw"), roll: mix("roll"), explode: mix("explode"), scale: mix("scale") };
}

/** Stills are kept when the visitor asked for less motion or less data. */
function wantsStills() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData === true;
}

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

interface Layout {
  heroEnd: number;
  hero: { x: number; y: number; size: number };
  sectionTop: number;
  sectionHeight: number;
  section: { x: number; y: number; size: number };
  parts: Array<{ id: PartId; element: HTMLElement; middle: number }>;
}

/**
 * The live mechanism: one canvas fixed behind the page, seen through the two
 * sections that have no background of their own (the first screen and
 * Engineering). Each of them holds a square marked `data-stage` with a still
 * image; the canvas draws the object in exactly the same place, then the
 * stills fade out. If WebGL is missing, the stills simply stay.
 *
 * Scrolling turns the crank. It never moves or holds the page.
 */
export function MechanismStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const label = labelRef.current!;
    const cleanup = new AbortController();
    const { signal } = cleanup;
    let scene: MechanismScene | null = null;
    let layout: Layout | null = null;
    let active: PartId | null = null;
    let lastScroll = scrollY;
    let zone: "hero" | "section" | null = null;
    let queued = 0;

    function measure() {
      const hero = document.querySelector<HTMLElement>('[data-stage="hero"]');
      const section = document.querySelector<HTMLElement>('[data-stage="apart"]');
      const heroSection = hero?.closest("section");
      const apartSection = section?.closest("section");
      if (!hero || !section || !heroSection || !apartSection) return;
      const pinned = (el: HTMLElement) => {
        const { left, width } = el.getBoundingClientRect();
        return { x: left, y: Number.parseFloat(getComputedStyle(el).top) || 0, size: width };
      };
      const top = apartSection.getBoundingClientRect().top + scrollY;
      layout = {
        heroEnd: heroSection.offsetHeight,
        hero: pinned(hero),
        sectionTop: top,
        sectionHeight: apartSection.offsetHeight,
        section: pinned(section),
        parts: [...document.querySelectorAll<HTMLElement>("[data-part]")].map((element) => {
          const rect = element.getBoundingClientRect();
          return { id: element.dataset.part as PartId, element, middle: rect.top + scrollY + rect.height / 2 };
        }),
      };
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      update();
    }

    function setActive(next: PartId | null) {
      if (next === active) return;
      active = next;
      for (const part of layout?.parts ?? []) part.element.toggleAttribute("data-active", part.id === next);
      scene?.highlight(next);
      label.textContent = next ? PART_LABELS[next] : "";
      label.toggleAttribute("data-shown", next !== null);
    }

    function update() {
      queued = 0;
      if (!layout) return;
      const y = scrollY;
      const vh = innerHeight;
      const inHero = y < layout.heroEnd;
      canvas.parentElement!.dataset.zone = inHero ? "hero" : "section";
      const inSection = y + vh > layout.sectionTop && y < layout.sectionTop + layout.sectionHeight + vh;

      // Which part is being read: the one nearest the middle of the screen.
      let nearest: PartId | null = null;
      if (inSection && layout.section.x > innerWidth * 0.3) {
        let best = Number.POSITIVE_INFINITY;
        for (const part of layout.parts) {
          const distance = Math.abs(part.middle - (y + vh * 0.5));
          if (distance < best && distance < vh * 0.42) {
            best = distance;
            nearest = part.id;
          }
        }
      }
      setActive(nearest);

      if (scene) {
        const nextZone = inHero ? "hero" : inSection ? "section" : null;
        const entering = nextZone !== zone;
        zone = nextZone;
        if (inHero) {
          scene.setFrame(layout.hero);
          scene.setPose(between(POSES.hero, POSES.heroEnd, ease(clamp(y / layout.heroEnd))), entering);
        } else if (inSection) {
          const enter = ease(clamp((y + vh - layout.sectionTop) / (vh * 0.95)));
          const through = clamp((y + vh / 2 - layout.sectionTop) / layout.sectionHeight);
          const pose = between({ ...POSES.apart, explode: 0.12, tilt: 0.75 }, POSES.apart, enter);
          scene.setFrame(layout.section);
          scene.setPose({ ...pose, yaw: pose.yaw + (through - 0.5) * 0.7 }, entering);
        }
        scene.setVisible(nextZone !== null && !document.hidden);
        const moved = y - lastScroll;
        if (moved && Math.abs(moved) < vh) scene.turn(moved * 0.0045);
      }
      lastScroll = y;
    }

    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };

    addEventListener("scroll", schedule, { passive: true, signal });
    document.addEventListener("visibilitychange", schedule, { signal });
    const resizes = new ResizeObserver(measure);
    resizes.observe(document.body);
    addEventListener("resize", measure, { signal });
    measure();

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      addEventListener(
        "pointermove",
        (e) => scene?.lean((e.clientX / innerWidth - 0.5) * 0.22, (e.clientY / innerHeight - 0.5) * 0.14),
        { passive: true, signal },
      );
    }

    canvas.addEventListener(
      "webglcontextlost",
      () => {
        scene?.setVisible(false);
        setReady(false);
      },
      { signal },
    );

    (async () => {
      if (wantsStills() || !hasWebGL()) return;
      await whenIdle();
      if (signal.aborted) return;
      try {
        const family = getComputedStyle(document.documentElement).getPropertyValue("--font-commissioner").trim();
        const [{ createMechanismScene }] = await Promise.all([
          import("./scene"),
          document.fonts.load(`600 40px ${family}`).catch(() => undefined),
        ]);
        if (signal.aborted) return;
        const compact = innerWidth < 768;
        const created = await createMechanismScene(canvas, {
          compact,
          fontFamily: family,
          maxPixelRatio: compact ? 2 : 1.75,
        });
        if (signal.aborted) return created.dispose();
        scene = created;
        let frames = 0;
        scene.onFrame(() => {
          // Swap only once the object has really been drawn.
          if (++frames === 3) setReady(true);
          if (!active || !scene) return;
          // All names line up in one column; the leader lines make up the difference.
          const { x, y } = scene.locate(active);
          const reach = x - scene.locate("dial").x + 36;
          label.dataset.side = active === "crank" ? "top" : "left";
          label.style.setProperty("--reach", `${Math.max(28, reach).toFixed(1)}px`);
          label.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        });
        measure();
        scene.turn(2.4);
      } catch {
        // No usable WebGL: the still images are already in place.
      }
    })();

    return () => {
      cleanup.abort();
      resizes.disconnect();
      cancelAnimationFrame(queued);
      scene?.dispose();
    };
  }, []);

  return (
    <div className="mechanism pointer-events-none fixed inset-x-0 top-0 h-lvh print:hidden" data-live={ready || undefined} aria-hidden>
      <canvas ref={canvasRef} className="size-full" />
      <div ref={labelRef} className="mechanism-label" />
    </div>
  );
}
