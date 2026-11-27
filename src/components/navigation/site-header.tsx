"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site, socials } from "@/content/site";
import { SocialIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Avatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-forest font-serif text-[0.95rem] text-bone",
        className,
      )}
    >
      {site.avatar ? (
        <Image src={site.avatar} alt="" fill sizes="36px" className="object-cover" />
      ) : (
        <span aria-hidden className="translate-y-px italic">
          {site.initials}
        </span>
      )}
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Dark pages (the documentary chapters) get a night header — unless the
  // paper-coloured mobile menu is open on top of them.
  const night = pathname.startsWith("/beyond") && !open;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sm text-paper focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "sticky top-0 z-50 transition-[background-color,box-shadow,color] duration-500",
          night
            ? cn("text-bone", scrolled ? "bg-night/95 shadow-[0_1px_0_var(--color-night-line)]" : "bg-night/0")
            : scrolled || open
              ? "bg-paper/95 shadow-[0_1px_0_var(--color-line)]"
              : "bg-paper/0",
        )}
      >
        <div className="container-page flex h-16 items-center justify-between md:h-20">
          <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name} — home`}>
            <Avatar />
            <span className="font-serif text-lg leading-none tracking-tight md:text-xl">
              {site.name}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            <ul className="flex items-center gap-7">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "group relative font-serif text-[1.05rem] transition-colors",
                      night
                        ? "text-bone/75 hover:text-bone aria-[current=page]:text-bone"
                        : "text-ink-soft hover:text-ink aria-[current=page]:text-ink",
                    )}
                  >
                    {item.label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className={cn(
                "rounded-full px-5 py-2.5 font-serif text-[1.05rem] leading-none transition-colors",
                night ? "bg-bone text-night hover:bg-olive-tint" : "bg-ink text-paper hover:bg-forest",
              )}
            >
              Contact
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative -mr-2 flex h-11 items-center gap-2 px-2 md:hidden"
          >
            <span className="eyebrow">{open ? "Close" : "Menu"}</span>
            <span aria-hidden className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute left-0 h-px w-full bg-current transition-transform duration-500",
                  open ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-px w-full bg-current transition-transform duration-500",
                  open ? "top-1.5 -rotate-45" : "top-3",
                )}
              />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col bg-paper md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Mobile" className="container-page flex flex-1 flex-col justify-between pt-8 pb-10">
              <ul className="flex flex-col">
                {[...nav, { label: "Contact", href: "/contact" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    className="border-b border-line"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-4"
                    >
                      <span className="display text-5xl">{item.label}</span>
                      <span className="eyebrow text-ink-mute">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="flex items-center gap-3">
                {socials.map((s) => (
                  <a
                    key={s.href}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center rounded-md border border-line"
                  >
                    <SocialIcon icon={s.icon} className="size-4" />
                  </a>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
