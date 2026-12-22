"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { nav, site } from "@/content/site";

/** Full-screen menu on small screens, using the browser's own popover (Esc, focus and dismissal included). */
export function MobileMenu() {
  const ref = useRef<HTMLDivElement>(null);
  const close = () => ref.current?.hidePopover();

  return (
    <div className="ml-auto md:hidden">
      <button type="button" popoverTarget="site-menu" aria-label="Open menu" className="-mr-3 grid size-12 place-items-center">
        <Menu className="size-6" strokeWidth={1.5} aria-hidden />
      </button>
      <div
        ref={ref}
        id="site-menu"
        popover="auto"
        className="site-menu m-0 h-dvh max-h-none w-full max-w-none bg-graphite text-bone"
      >
        <div className="flex h-full flex-col px-[clamp(1.25rem,4.5vw,4.5rem)]">
          <div className="flex h-16 items-center justify-end">
            <button type="button" onClick={close} aria-label="Close menu" className="-mr-3 grid size-12 place-items-center">
              <X className="size-6" strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <nav aria-label="Main" className="my-auto">
            <ul className="flex flex-col">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} className="title-xl block py-2">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href={`mailto:${site.email}`} className="link self-start pb-10 text-bone-soft">
            {site.email}
          </a>
        </div>
      </div>
    </div>
  );
}
