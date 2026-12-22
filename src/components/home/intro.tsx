"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { mechanismStore } from "@/components/mechanism/store";
import { InlineScript } from "@/components/ui/inline-script";
import { site } from "@/content/site";
import still from "../../../public/images/gyroscope/hero.webp";

/** How long the count takes, in ms. */
const COUNT = 1700;
/** The longest it waits for the live object when that is nearly there. */
const PATIENCE = 3200;
/** Where the count stands while it waits. */
const WAIT_AT = 0.92;

/**
 * Decides before the first paint whether the intro plays: once per session, not
 * for links to a section, reduced motion or very low screens. Without
 * JavaScript it never shows, and if the page's code fails to arrive it leaves.
 */
const DECIDE = `(function(){var e=document.currentScript.previousElementSibling;try{if(location.hash||innerHeight<480||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("nc-intro"))return;sessionStorage.setItem("nc-intro","1")}catch(_){return}e.dataset.phase="count";setTimeout(function(){e.removeAttribute("data-phase")},8000)})()`;

/** Graduated like the rings: a mark for every five, a long one for every 25. */
const SCALE = Array.from({ length: 21 }, (_, i) => `M${i * 12 + 0.5} 0v${i % 5 ? 6 : 12}`).join("");

const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * The opening of the homepage, in three phases (all styled in globals.css):
 *   count  the first screen in miniature, its lamp coming on with the count
 *   open   the miniature grows into the first screen
 *   land   it dissolves into the real one underneath, and the text rises
 *
 * The count also covers the moment the live object is being built, so the
 * opening runs smoothly. Any key, click or scroll cuts the count short.
 */
export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const number = numberRef.current!;
    if (!root.dataset.phase) return;

    const cleanup = new AbortController();
    const { signal } = cleanup;
    const picture = root.querySelector("img")!;
    let hurried = false;
    for (const type of ["pointerdown", "keydown", "wheel"]) {
      addEventListener(type, () => (hurried = true), { signal, passive: true });
    }

    const count = () =>
      new Promise<void>((resolve) => {
        let start = 0;
        let last = 0;
        let shown = 0;
        const tick = (now: number) => {
          if (signal.aborted) return;
          start ||= last = now;
          const time = now - start;
          const waiting = time < PATIENCE && (mechanismStore.get().building || !picture.complete);
          const goal = hurried ? 1 : Math.min(ease(Math.min(1, time / COUNT)), waiting ? WAIT_AT : 1);
          // It catches up quickly after a wait, but never jumps.
          shown = Math.min(goal, shown + (now - last) / 600);
          last = now;
          root.style.setProperty("--count", shown.toFixed(3));
          number.textContent = String(Math.round(shown * 100)).padStart(3, "0");
          if (shown < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });

    (async () => {
      await count();
      for (const phase of ["open", "land"]) {
        if (signal.aborted || !root.dataset.phase) return;
        root.dataset.phase = phase;
        // The stylesheet knows how long each phase takes.
        await Promise.allSettled(root.getAnimations({ subtree: true }).map((animation) => animation.finished));
      }
      if (!signal.aborted) root.removeAttribute("data-phase");
    })();

    return () => cleanup.abort();
  }, []);

  return (
    <>
      <div ref={rootRef} className="intro print:hidden" aria-hidden suppressHydrationWarning>
        <div className="intro-window">
          <div className="stage-hero">
            {/* The same picture, size and place as in Hero. */}
            <Image src={still} alt="" sizes="(min-width: 64rem) 110vh, 134vw" preload className="mechanism-still" />
          </div>
        </div>

        <div className="intro-text">
          <div className="container-page flex h-16 items-center gap-3 md:h-20">
            <span className="flared grid size-9 place-items-center rounded-full border border-line-strong text-sm">
              {site.firstName[0]}
              {site.lastName[0]}
            </span>
            <span className="flared text-lg">{site.name}</span>
          </div>

          <div className="intro-count">
            <p className="font-medium tracking-[-0.01em]">{site.role}</p>
            <svg viewBox="0 0 241 12" className="intro-scale">
              <path d={SCALE} />
              <path d={SCALE} />
            </svg>
            <p className="intro-small tabular-nums">
              <span ref={numberRef} className="text-bone">
                000
              </span>{" "}
              / 100
            </p>
          </div>

          <p className="intro-small absolute inset-x-0 bottom-6 text-center md:bottom-8">{site.location}</p>
        </div>
      </div>
      <InlineScript html={DECIDE} />
    </>
  );
}
