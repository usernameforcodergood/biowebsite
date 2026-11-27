"use client";

import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { heroVideo } from "@/content/photos";
import { useIntroComplete } from "@/hooks/use-intro-ready";
import { site } from "@/content/site";

/**
 * The establishing shot. A muted landscape film inside a rounded frame that
 * grows to full width as it reaches the centre of the screen — the moment
 * the site "opens up" after the quiet greeting.
 */
export function CinematicFrame() {
  const ref = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const inner = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [32, 20]);

  // Autoplay only when visible and motion is welcome; pause off-screen.
  // Waits until the intro photo has landed in this frame, so the film
  // starts from the same first frame the visitor is already looking at.
  const introComplete = useIntroComplete();
  useEffect(() => {
    const el = video.current;
    if (!el || reduce || !introComplete) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().then(() => setPlaying(true)).catch(() => {});
        else {
          el.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, introComplete]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
    else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <section aria-label="Curiosity without boundaries" className="container-page">
      <motion.div
        ref={ref}
        data-intro-target
        style={reduce ? { borderRadius: 20 } : { scale, borderRadius: radius }}
        className="relative isolate aspect-[4/5] origin-top overflow-hidden bg-night text-bone sm:aspect-[4/3] lg:aspect-[16/8]"
      >
        <motion.div className="absolute inset-0 -z-10" style={reduce ? undefined : { scale: inner }}>
          <video
            ref={video}
            className="size-full object-cover"
            poster={heroVideo.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            tabIndex={-1}
          >
            {heroVideo.sources.map((s) => (
              <source key={s.src} src={s.src} type="video/mp4" media={s.media} />
            ))}
          </video>
        </motion.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night/75 via-night/10 to-night/30" />

        <div className="flex h-full flex-col justify-between p-5 sm:p-8 md:p-12">
          <div className="eyebrow flex items-start justify-between gap-4 text-bone/75">
            <span>{site.pillars.join(" · ")}</span>
            <span className="hidden sm:inline">N° 000 — Establishing shot</span>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="display max-w-[14ch] text-[clamp(2.5rem,7vw,6.5rem)]">
              Curiosity <span className="italic">without</span> boundaries.
            </p>
            <div className="flex items-center gap-4 md:flex-col md:items-end">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause background film" : "Play background film"}
                className="grid size-10 place-items-center rounded-full border border-bone/40 transition-colors hover:bg-bone hover:text-night"
              >
                {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              </button>
              <p className="eyebrow text-bone/70 md:text-right">
                {heroVideo.caption}
                <br />
                <span className="text-bone/45">{heroVideo.credit}</span>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
