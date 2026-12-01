import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/content/photos";
import { nav, site, socials } from "@/content/site";
import { SocialIcon } from "@/components/ui/icons";
import { isTodo } from "@/lib/utils";

/** Toba's closing card: a dark photograph, one question, and the way out. */
export function SiteFooter() {
  const hasEmail = !isTodo(site.email);

  return (
    <footer data-print="hide" className="container-page pb-4 md:pb-6">
      <div className="relative isolate overflow-hidden rounded-[var(--radius-frame)] bg-night text-bone">
        <Image
          src={photos.fogForest.src}
          alt=""
          fill
          sizes="(min-width: 1408px) 1312px, 100vw"
          quality={60}
          className="-z-10 object-cover object-[50%_60%] opacity-55"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/60 to-night/20" />

        <div className="flex min-h-[26rem] flex-col justify-between gap-16 p-6 sm:p-10 md:min-h-[30rem] md:p-14">
          <div className="max-w-xl">
            <p className="eyebrow mb-6 text-bone/60">(06) — Contact</p>
            <h2 className="display text-[clamp(2.4rem,5.5vw,4.5rem)]">
              Have an idea, a trail, <span className="italic">or a question?</span>
            </h2>
            <Link
              href={hasEmail ? `mailto:${site.email}` : "/contact"}
              className="group mt-8 inline-flex items-center gap-3 rounded-full border border-bone/30 px-5 py-3 text-sm transition-colors hover:border-bone hover:bg-bone hover:text-night"
            >
              {hasEmail ? "Send an email" : "Get in touch"}
              <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            </Link>
          </div>

          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-md bg-bone text-night transition-colors hover:bg-olive-tint"
                >
                  <SocialIcon icon={s.icon} className="size-4" />
                </a>
              ))}
            </div>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 font-serif text-lg">
                {[{ label: "CV", href: "/cv" }, { label: "Developer", href: "/developer" }, ...nav, { label: "Contact", href: "/contact" }].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-bone/80 transition-colors hover:text-bone">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      <div className="eyebrow flex flex-col gap-2 px-1 pt-5 text-ink-mute sm:flex-row sm:justify-between">
        <span>
          © {site.year} {site.name}
        </span>
        <span>Photography: personal &amp; OurWay archive</span>
      </div>
    </footer>
  );
}
