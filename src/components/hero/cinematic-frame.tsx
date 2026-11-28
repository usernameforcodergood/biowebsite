"use client";

import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { heroSequence } from "@/content/photos";
import { site } from "@/content/site";
import { useIntroComplete } from "@/hooks/use-intro-ready";
import { isTodo } from "@/lib/utils";

const HOLD = 6500; // ms each photograph stays on screen
const FADE = 1.6; // s cross-fade
const EASE = [0.45, 0, 0.55, 1] as const;

/**
 * The establishing shot. Personal photographs cross-fade inside a rounded
 * frame that grows to full width as it reaches the centre of the screen.
 * Each one drifts slowly forward (a Ken Burns push-in) so the frame feels
 * like film without the weight or softness of a compressed video.
 *
 * The first photograph is the intro loader's image: the sequence only starts
 * once the loader has landed in this frame, so the handoff has no cut.
 */
export function CinematicFrame() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const introComplete = useIntroComplete();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const inner = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [32, 20]);

  // Only advance while on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = introComplete && !reduce && !paused && visible;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % heroSequence.length), HOLD);
    return () => clearTimeout(t);
  }, [running, index]);

  const current = heroSequence[index];
  // The very first photo holds perfectly still until the intro has landed.
  const drift = running || index > 0;

  return (
    <section aria-label="Curiosity without boundaries" className="container-page">
      <motion.div
        ref={ref}
        data-intro-target
        style={reduce ? { borderRadius: 20 } : { scale, borderRadius: radius }}
        className="relative isolate aspect-[4/5] origin-top overflow-hidden bg-night text-bone sm:aspect-[4/3] lg:aspect-[16/8]"
      >
        <motion.div
          data-intro-image
          className="absolute inset-0 -z-10"
          style={reduce ? undefined : { scale: inner }}
        >
          {/* All photographs stay mounted, so each is loaded before its turn. */}
          {heroSequence.map((photo, i) => {
            const active = i === index;
            return (
              <motion.div
                key={photo.src}
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: active ? 1 : 0 }}
                transition={{ duration: FADE, ease: EASE }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={false}
                  animate={{ scale: active && drift && !reduce ? 1.08 : 1 }}
                  // Push in slowly while showing; reset only once fully faded out.
                  transition={
                    active
                      ? { duration: (HOLD + FADE * 1000) / 1000, ease: "linear" }
                      : { duration: 0, delay: FADE }
                  }
                >
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    // The first photo is shared, pixel for pixel, with the intro loader.
                    {...(i === 0 ? { unoptimized: true, preload: true } : { quality: 90 })}
                    sizes="(min-width: 1408px) 1312px, 100vw"
                    className="object-cover"
                    style={{ objectPosition: photo.focus }}
                  />
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night/75 via-night/10 to-night/30" />

        <div className="flex h-full flex-col justify-between p-5 sm:p-8 md:p-12">
          <div className="eyebrow flex items-start justify-between gap-4 text-bone/75">
            <span>{site.pillars.join(" · ")}</span>
            <span className="hidden tabular-nums sm:inline">
              N° {String(index + 1).padStart(2, "0")} / {String(heroSequence.length).padStart(2, "0")}
            </span>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="display max-w-[14ch] text-[clamp(2.5rem,7vw,6.5rem)]">
              Curiosity <span className="italic">without</span> boundaries.
            </p>
            <div className="flex items-center gap-4 md:flex-col md:items-end">
              {!reduce && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play the photo sequence" : "Pause the photo sequence"}
                  className="grid size-10 place-items-center rounded-full border border-bone/40 transition-colors hover:bg-bone hover:text-night"
                >
                  {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
                </button>
              )}
              <p className="eyebrow min-w-[12rem] text-bone/80 md:text-right" aria-live="off">
                {isTodo(current.location) ? "Personal archive" : current.location}
                <br />
                <span className="text-bone/55">{current.credit}</span>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
