"use client";

import { animate, motion, useMotionValue } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { INTRO_COMPLETE_EVENT, INTRO_EVENT } from "@/hooks/use-intro-ready";
import { heroSequence } from "@/content/photos";
import { site } from "@/content/site";

const EASE = [0.76, 0, 0.24, 1] as const;
const TILE = "4.75rem"; // half of the 9.5rem tile

type Phase = "count" | "expand" | "settle" | "gone";

function release() {
  const html = document.documentElement;
  html.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

function complete() {
  const html = document.documentElement;
  if (html.dataset.intro === "playing") release();
  html.dataset.introComplete = "1";
  window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
}

/**
 * Toba-style intro in three movements:
 *   1. count  — a small tile of the opening photograph, and a counter
 *   2. expand — the tile opens to fill the screen
 *   3. settle — the photo glides down into the photo frame on the home page,
 *               matching its exact position, crop and corner radius, while
 *               the page fades in around it. The loader then steps away,
 *               leaving the identical photograph underneath — no visible cut.
 * Plays once per session, only when a visit starts on the home page.
 */
export function IntroLoader() {
  const isHome = usePathname() === "/";
  const [phase, setPhase] = useState<Phase>("count");
  const counter = useRef<HTMLSpanElement>(null);
  const progress = useMotionValue(0);

  const root = useRef<HTMLDivElement>(null);
  const settleClip = useRef<HTMLDivElement>(null);
  const imageBox = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const grade = useRef<HTMLDivElement>(null);

  // Navigating away mid-intro releases the page immediately.
  useEffect(() => {
    if (!isHome && document.documentElement.dataset.intro === "playing") complete();
  }, [isHome]);

  // 1. Count. (When the intro is skipped, remove the hidden loader entirely.)
  useEffect(() => {
    if (document.documentElement.dataset.intro !== "playing") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off sync with the pre-paint flag
      setPhase("gone");
      return;
    }
    const controls = animate(0, 100, {
      duration: 1.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        progress.set(v / 100);
        if (counter.current) counter.current.textContent = String(Math.round(v)).padStart(3, "0");
      },
      onComplete: () => setPhase("expand"),
    });
    // If anything goes wrong, the inline script in <head> releases the page.
    return () => controls.stop();
  }, [progress]);

  // 2. Expand → 3. Settle.
  useEffect(() => {
    if (phase === "expand") {
      const t = setTimeout(() => setPhase("settle"), 1000);
      return () => clearTimeout(t);
    }
    if (phase !== "settle") return;

    // Hand over first, so the page lays out exactly as it will end up,
    // then measure the frame on the next frame.
    release();
    let cancelled = false;
    const stops: Array<() => void> = [];

    const raf = requestAnimationFrame(() => {
      if (cancelled) return;
      const frame = document.querySelector<HTMLElement>("[data-intro-target]");
      const photo = frame?.querySelector<HTMLElement>("[data-intro-image]");
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const f = frame?.getBoundingClientRect();
      const v = photo?.getBoundingClientRect();

      // No frame on screen (e.g. restored scroll position): simply fade.
      if (!f || !v || f.top >= vh || f.bottom <= 0) {
        const a = animate(root.current!, { opacity: 0 }, { duration: 0.7, ease: EASE, onComplete: () => setPhase("gone") });
        stops.push(() => a.stop());
        return;
      }

      const radius = parseFloat(getComputedStyle(frame!).borderTopLeftRadius) || 20;
      const DURATION = 1.15;

      // Outer clip shrinks from the full screen to the frame's box.
      stops.push(
        animate(
          settleClip.current!,
          {
            clipPath: [
              "inset(0px 0px 0px 0px round 0px)",
              `inset(${f.top}px ${vw - f.right}px ${vh - f.bottom}px ${f.left}px round ${radius}px)`,
            ],
          },
          { duration: DURATION, ease: EASE },
        ).stop,
      );

      // The photo itself moves to where the photo layer sits inside the frame,
      // so the crop matches the image underneath exactly.
      const box = imageBox.current!;
      box.style.right = "auto";
      box.style.bottom = "auto";
      stops.push(
        animate(
          box,
          { top: [0, v.top], left: [0, v.left], width: [vw, v.width], height: [vh, v.height] },
          { duration: DURATION, ease: EASE },
        ).stop,
      );

      // Swap the loader's flat shade for the frame's own gradient.
      stops.push(animate(shade.current!, { opacity: 0 }, { duration: DURATION * 0.8 }).stop);
      stops.push(animate(grade.current!, { opacity: 1 }, { duration: DURATION * 0.8 }).stop);

      // The night backdrop dissolves so the page appears around the photo.
      stops.push(animate(root.current!, { backgroundColor: "rgba(15,17,15,0)" }, { duration: 0.8, ease: EASE }).stop);

      // Once landed, step away: the identical photograph is underneath.
      const t = setTimeout(() => {
        const a = animate(settleClip.current!, { opacity: 0 }, { duration: 0.45, onComplete: () => setPhase("gone") });
        stops.push(() => a.stop());
      }, DURATION * 1000);
      stops.push(() => clearTimeout(t));
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stops.forEach((s) => s());
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "gone") complete();
  }, [phase]);

  if (!isHome || phase === "gone") return null;

  const expanded = phase !== "count";

  return (
    <div
      ref={root}
      data-intro-loader
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] text-bone"
      style={{ backgroundColor: "rgb(15,17,15)" }}
    >
      <div ref={settleClip} className="absolute inset-0">
        {/* Tile → full screen */}
        <motion.div
          className="absolute inset-0 bg-night-soft"
          initial={{ clipPath: `inset(calc(50% - ${TILE}) calc(50% - ${TILE}) round 1.5rem)` }}
          animate={{
            clipPath: expanded
              ? "inset(0% 0% round 0rem)"
              : `inset(calc(50% - ${TILE}) calc(50% - ${TILE}) round 1.5rem)`,
          }}
          transition={{ duration: 1, ease: EASE }}
        >
          <div ref={imageBox} className="absolute inset-0">
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.25 }}
              animate={{ scale: expanded ? 1 : 1.25 }}
              transition={{ duration: 1.25, ease: EASE }}
            >
              {/* Same file and framing as the first photo in the home page frame. */}
              <Image
                src={heroSequence[0].src}
                alt=""
                fill
                preload
                unoptimized
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: heroSequence[0].focus }}
              />
            </motion.div>
            <div ref={shade} className="absolute inset-0 bg-night/25" />
            <div
              ref={grade}
              className="absolute inset-0 bg-gradient-to-t from-night/75 via-night/10 to-night/30 opacity-0"
            />
          </div>
        </motion.div>
      </div>

      {/* Chrome around the tile */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: expanded ? 0 : 1 }}
        transition={{ duration: 0.35 }}
      >
        <div className="container-page flex items-center gap-3 pt-6 md:pt-8">
          <span className="grid size-9 place-items-center rounded-full border border-bone/25 font-serif text-sm">
            {site.initials}
          </span>
          <span className="font-serif text-xl">{site.name}</span>
        </div>

        <div className="absolute inset-x-0 top-[calc(50%+6.5rem)] flex flex-col items-center gap-5 px-6 text-center">
          <p className="text-sm text-bone/85">{site.pillars.join(" · ")}</p>
          <div className="h-px w-56 overflow-hidden bg-bone/20 sm:w-72">
            <motion.div className="h-full origin-left bg-bone" style={{ scaleX: progress }} />
          </div>
          <p className="eyebrow text-bone/70">
            <span ref={counter} className="tabular-nums">
              000
            </span>
            <span className="ml-1">/ 100</span>
          </p>
        </div>

        <p className="eyebrow absolute bottom-6 left-1/2 -translate-x-1/2 text-bone/40 md:bottom-8">
          Field Journal — Vol. 01
        </p>
      </motion.div>
    </div>
  );
}
