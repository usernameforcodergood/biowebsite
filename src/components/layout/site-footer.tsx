import Link from "next/link";
import { site, socials } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-line bg-graphite print:hidden">
      <div className="container-page flex flex-col gap-6 py-10 text-[0.9375rem] text-bone-mute md:flex-row md:items-center md:justify-between">
        <p>
          {site.name}, {site.location}
        </p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          <li>
            <Link href="/cv" className="link">
              CV
            </Link>
          </li>
          {socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="link">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <a href={site.source} className="link">
              Source of this site
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
