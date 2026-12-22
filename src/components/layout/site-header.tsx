import Link from "next/link";
import { nav, site } from "@/content/site";
import { MobileMenu } from "./mobile-menu";

/**
 * Fixed header. It is transparent at the top of the page and turns solid with
 * the scroll; on the homepage the name waits until the big one has left the
 * screen (both in globals.css, no JavaScript).
 */
export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 print:hidden">
      <div className="container-page flex h-16 items-center justify-between gap-8 md:h-20">
        <Link href="/" className="site-header-name flared -my-2 py-2 text-lg whitespace-nowrap">
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 lg:gap-10">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="py-3 text-[0.9375rem] text-bone-soft decoration-1 underline-offset-[0.4em] transition-colors hover:text-bone hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
