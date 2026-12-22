"use client";

import { animate, motion, useMotionValue } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { INTRO_COMPLETE_EVENT, INTRO_EVENT } from "@/hooks/use-intro-ready";
import { site } from "@/content/site";
import { workshopHero } from "@/content/workshop";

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
 * Intro in three movements:
 *   1. count  — a small tile of the hero photograph, and a counter
 *   2. expand — the tile opens to fill the screen
 *   3. settle — the loader dissolves into the identical hero underneath
 * Plays once per session, only when a visit starts on the home page.
 */
export function IntroLoader() {
  const isHome = usePathname() === "/";
  const [phase, setPhase] = useState<Phase>("count");
  const counter = useRef<HTMLSpanElement>(null);
  const progress = useMotionValue(0);

  const root = useRef<HTMLDivElement>(null);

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

    // Start the hero's entrance, then dissolve: the same photograph, with the
    // same framing and grade, is already underneath.
    release();
    const fade = animate(root.current!, { opacity: 0 }, { duration: 0.7, ease: EASE, onComplete: () => setPhase("gone") });
    return () => fade.stop();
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
      <div className="absolute inset-0">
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
          <div className="absolute inset-0">
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.25 }}
              animate={{ scale: expanded ? 1 : 1.25 }}
              transition={{ duration: 1.25, ease: EASE }}
            >
              {/* Same file, framing and grade as WorkshopHero. */}
              <Image
                src={workshopHero.image.src}
                alt=""
                fill
                preload
                quality={75}
                sizes="100vw"
                className="object-cover object-[62%_66%] brightness-[0.62] saturate-[0.7]"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/30 to-night" />
            <div className="absolute inset-0 bg-gradient-to-r from-night/75 via-night/25 to-transparent" />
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
          {site.location}
        </p>
      </motion.div>
    </div>
  );
}
