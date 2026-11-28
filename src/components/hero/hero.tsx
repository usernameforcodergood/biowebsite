import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { SocialIcon } from "@/components/ui/icons";
import { hero } from "@/content/home";
import { site, socials } from "@/content/site";

/**
 * Toba's hero: a calm, conversational greeting set large in serif, one line
 * of context, and a quiet row of links — no noise competing with the name.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="container-page pt-14 pb-12 md:pt-24 md:pb-16">
      <Reveal afterIntro delay={0.05} y={12}>
        <p className="eyebrow mb-8 flex items-center gap-3 text-ink-mute md:mb-10">
          <span className="inline-block size-1.5 rounded-full bg-olive" aria-hidden />
          {site.location} — Personal archive, Vol. 01
        </p>
      </Reveal>

      <h1 id="hero-title" className="display text-[clamp(2.35rem,5.6vw,5.25rem)] text-ink">
        <SplitWords afterIntro delay={0.1} lines={[hero.greeting]} className="lg:whitespace-nowrap" />
        <SplitWords
          afterIntro
          delay={0.35}
          lines={hero.lines}
          className="text-ink-soft"
          lineClassName="[&:nth-child(2)]:italic"
        />
      </h1>

      <Reveal afterIntro delay={0.9} y={16} className="mt-10 flex flex-col gap-6 md:mt-12 md:flex-row md:items-end md:justify-between">
        <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-soft">{hero.sub}</p>

        <ul className="flex flex-wrap items-center gap-2" aria-label="Elsewhere">
          {socials.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid size-10 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
              >
                <SocialIcon icon={s.icon} className="size-4" />
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/contact"
              className="flex h-10 items-center rounded-md border border-line px-4 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              Contact
            </Link>
          </li>
        </ul>
      </Reveal>

      <span className="sr-only">{site.statement}</span>
    </section>
  );
}
