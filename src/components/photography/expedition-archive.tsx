"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { archiveCategories, expeditionArchive } from "@/content/expeditions";
import { cn, isTodo } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
type Category = (typeof archiveCategories)[number];

/**
 * Filterable photo archive with a fullscreen viewer. The viewer is a modal
 * dialog: focus moves into it, arrow keys browse, Escape closes and focus
 * returns to the photo that opened it.
 */
export function ExpeditionArchive() {
  const [filter, setFilter] = useState<Category>("All");
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<Map<number, HTMLButtonElement>>(new Map());
  const closeBtn = useRef<HTMLButtonElement>(null);

  const visible = useMemo(
    () => (filter === "All" ? expeditionArchive : expeditionArchive.filter((p) => p.category === filter)),
    [filter],
  );

  const close = useCallback(() => {
    setOpen((current) => {
      if (current !== null) requestAnimationFrame(() => triggers.current.get(current)?.focus());
      return null;
    });
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    if (open === null) return;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, close, step]);

  const current = open === null ? null : visible[open];

  return (
    <>
      <div role="group" aria-label="Filter photographs" className="flex flex-wrap gap-2">
        {archiveCategories.map((c) => {
          const count = c === "All" ? expeditionArchive.length : expeditionArchive.filter((p) => p.category === c).length;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cn(
                "eyebrow rounded-full border px-4 py-2 transition-colors",
                filter === c ? "border-bone bg-bone text-night" : "border-night-line text-bone-mute hover:border-bone/60 hover:text-bone",
              )}
            >
              {c} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="mt-10 columns-2 gap-3 md:columns-3 md:gap-5 lg:columns-4">
        <AnimatePresence mode="popLayout">
          {visible.map((photo, i) => (
            <motion.li
              key={photo.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mb-3 break-inside-avoid md:mb-5"
            >
              <button
                type="button"
                ref={(el) => {
                  if (el) triggers.current.set(i, el);
                  else triggers.current.delete(i);
                }}
                onClick={() => setOpen(i)}
                className="group block w-full text-left"
                aria-label={`Open photograph: ${photo.alt}`}
              >
                <span
                  className="relative block overflow-hidden rounded-lg bg-night-soft"
                  style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                >
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 48vw"
                    quality={60}
                    className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                  />
                </span>
                <span className="eyebrow mt-2 flex justify-between gap-2 text-bone-mute">
                  <span>{photo.category}</span>
                  <span className="truncate">{isTodo(photo.location) ? photo.credit : photo.location}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {current && open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photograph viewer"
            data-lenis-prevent
            className="fixed inset-0 z-[90] flex flex-col bg-night/97 text-bone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="container-page flex h-16 items-center justify-between md:h-20">
              <p className="eyebrow text-bone-mute tabular-nums">
                {String(open + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
              </p>
              <button
                ref={closeBtn}
                type="button"
                onClick={close}
                className="flex h-11 items-center gap-2 rounded-full border border-bone/30 px-4 text-sm hover:bg-bone hover:text-night"
              >
                Close <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="relative flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  className="absolute inset-x-4 inset-y-2 md:inset-x-24"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <Image src={current.src} alt={current.alt} fill sizes="100vw" quality={90} className="object-contain" />
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photograph"
                className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-night/60 ring-1 ring-bone/20 hover:bg-bone hover:text-night md:left-8"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photograph"
                className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-night/60 ring-1 ring-bone/20 hover:bg-bone hover:text-night md:right-8"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>

            <div className="container-page flex flex-col gap-1 py-5 md:flex-row md:items-end md:justify-between md:py-7">
              <p className="max-w-2xl font-serif text-lg leading-snug">{current.alt}</p>
              <p className="eyebrow shrink-0 text-bone-mute">
                {isTodo(current.location) ? "" : `${current.location} · `}
                {current.credit}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
