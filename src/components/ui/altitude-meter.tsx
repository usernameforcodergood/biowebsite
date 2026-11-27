"use client";

import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";

/** Kissavos — the mountain in the opening film. Height in metres. */
const SUMMIT = 1978;

/**
 * Scroll progress, measured as an ascent. A thin line on the right edge
 * climbs with the reader; the bottom of the page is the summit.
 * Decorative: hidden from assistive technology and from small screens.
 */
export function AltitudeMeter() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const label = useRef<HTMLSpanElement>(null);
  const [summit, setSummit] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (label.current) label.current.textContent = Math.round(v * SUMMIT).toLocaleString("en-US").padStart(5, "0");
    setSummit(v > 0.985);
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 mix-blend-difference text-white xl:flex"
    >
      <span className="eyebrow [writing-mode:vertical-rl]">{summit ? "Summit" : "Alt."}</span>
      <div className="relative h-40 w-px bg-white/25">
        <motion.div className="absolute inset-x-0 bottom-0 origin-bottom bg-white" style={{ scaleY: smooth, height: "100%" }} />
      </div>
      <span className="eyebrow tabular-nums [writing-mode:vertical-rl]">
        <span ref={label}>00000</span> m
      </span>
    </div>
  );
}
