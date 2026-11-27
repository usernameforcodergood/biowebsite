"use client";

import { motion } from "motion/react";
import { useIntroReady } from "@/hooks/use-intro-ready";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

type Props = {
  /** Each entry renders as its own line. */
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  afterIntro?: boolean;
};

/**
 * Masked word-by-word reveal. The full sentence stays in the accessible
 * name; the animated words are hidden from assistive technology.
 */
export function SplitWords({ lines, className, lineClassName, delay = 0, stagger = 0.045, afterIntro }: Props) {
  const ready = useIntroReady();
  const play = afterIntro ? ready : true;
  let index = 0;

  // Cap the cascade so long headings are fully readable within ~1s.
  const wordCount = lines.reduce((n, l) => n + l.split(" ").length, 0);
  const step = Math.min(stagger, 0.35 / Math.max(wordCount, 1));

  return (
    <span className={cn("block", className)}>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden className="block">
        {lines.map((line, li) => (
          <span key={li} className={cn("block", lineClassName)}>
            {line.split(" ").map((word, wi) => {
              const i = index++;
              return (
                <span key={wi} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                  <motion.span
                    className="inline-block will-change-transform"
                    initial={{ y: "110%" }}
                    {...(play
                      ? afterIntro
                        ? { animate: { y: "0%" } }
                        : { whileInView: { y: "0%" }, viewport: { once: true, margin: "0px 0px -10% 0px" } }
                      : {})}
                    transition={{ duration: 0.85, ease: EASE, delay: delay + i * step }}
                  >
                    {word}
                  </motion.span>
                  {" "}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
}
