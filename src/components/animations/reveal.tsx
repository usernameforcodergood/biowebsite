"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { useIntroReady } from "@/hooks/use-intro-ready";

const EASE = [0.16, 1, 0.3, 1] as const;

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  /** Hold the animation until the intro loader has finished. */
  afterIntro?: boolean;
};

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({ delay = 0, y = 28, afterIntro, children, ...rest }: RevealProps) {
  const ready = useIntroReady();
  const hold = afterIntro && !ready;

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      {...(hold
        ? {}
        : afterIntro
          ? { animate: { opacity: 1, y: 0 } }
          : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "0px 0px -12% 0px" } })}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
