"use client";

import { animate, motion, useMotionValue } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { INTRO_EVENT } from "@/hooks/use-intro-ready";
import { photos } from "@/content/photos";
import { site } from "@/content/site";

const EASE = [0.76, 0, 0.24, 1] as const;
const TILE = "4.75rem"; // half of the 9.5rem tile

type Phase = "count" | "expand" | "exit" | "gone";

/**
 * Toba-style intro: a small landscape tile and a counter. When the count
 * reaches 100 the tile opens into the full screen, then gives way to the
 * page. Plays once per session; skipped entirely for reduced motion.
 */
export function IntroLoader() {
  // The intro belongs to the home page only; deep links open straight away.
  const isHome = usePathname() === "/";
  const [phase, setPhase] = useState<Phase>("count");

  // Navigating away mid-intro releases the page immediately.
  useEffect(() => {
    const html = document.documentElement;
    if (!isHome && html.dataset.intro === "playing") {
      html.dataset.intro = "done";
      window.dispatchEvent(new Event(INTRO_EVENT));
    }
  }, [isHome]);
  const counter = useRef<HTMLSpanElement>(null);
  const progress = useMotionValue(0);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "playing") return;

    const controls = animate(0, 100, {
      duration: 1.9,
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

  useEffect(() => {
    if (phase === "expand") {
      const t = setTimeout(() => setPhase("exit"), 1050);
      return () => clearTimeout(t);
    }
    if (phase === "exit") {
      const html = document.documentElement;
      html.dataset.intro = "done";
      window.dispatchEvent(new Event(INTRO_EVENT));
      const t = setTimeout(() => setPhase("gone"), 800);
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (!isHome || phase === "gone") return null;

  const expanded = phase !== "count";

  return (
    <motion.div
      data-intro-loader
      aria-hidden
      className="fixed inset-0 z-[100] bg-night text-bone"
      animate={{ opacity: phase === "exit" ? 0 : 1 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      {/* Landscape: clipped to a tile, then opened to full screen */}
      <motion.div
        className="absolute inset-0 bg-night-soft"
        initial={{ clipPath: `inset(calc(50% - ${TILE}) calc(50% - ${TILE}) round 1.5rem)`, scale: 1 }}
        animate={{
          clipPath: expanded
            ? "inset(0% 0% round 0rem)"
            : `inset(calc(50% - ${TILE}) calc(50% - ${TILE}) round 1.5rem)`,
        }}
        transition={{ duration: 1.05, ease: EASE }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.25 }}
          animate={{ scale: expanded ? 1 : 1.25 }}
          transition={{ duration: 1.3, ease: EASE }}
        >
          <Image
            src={photos.cairnClouds.src}
            alt=""
            fill
            preload
            sizes="100vw"
            quality={75}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-night/25" />
        </motion.div>
      </motion.div>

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
    </motion.div>
  );
}
