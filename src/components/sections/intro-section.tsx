import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { intro } from "@/content/home";
import { site } from "@/content/site";

/**
 * Next Figures' split: label and portrait in the margin, a large paragraph
 * beside it, then a small fact sheet in the Charisiss manner.
 */
export function IntroSection() {
  return (
    <section aria-labelledby="intro-label" className="container-page pt-24 md:pt-36">
      <div className="grid gap-10 border-t border-line pt-8 md:grid-cols-12 md:gap-6 md:pt-10">
        <div className="flex items-start gap-5 md:col-span-4 md:flex-col md:gap-8 lg:col-span-5">
          <p id="intro-label" className="font-serif text-xl text-ink-mute italic">
            {intro.label}
          </p>
          <Reveal className="ml-auto w-28 sm:w-36 md:ml-0 md:w-48 lg:w-56">
            <figure className="relative aspect-[4/5] overflow-hidden rounded-xl bg-paper-deep">
              <Image
                src={site.portrait.src}
                alt={site.portrait.alt}
                fill
                sizes="(min-width: 1024px) 14rem, (min-width: 768px) 12rem, 9rem"
                quality={90}
                className="object-cover object-[50%_30%]"
              />
            </figure>
          </Reveal>
        </div>

        <Reveal className="md:col-span-8 lg:col-span-7">
          <p className="text-[clamp(1.35rem,2.3vw,2rem)] leading-[1.35] tracking-[-0.01em] text-ink">{intro.body}</p>

          <dl className="mt-10 grid gap-x-6 gap-y-5 border-t border-line pt-6 sm:grid-cols-2">
            {intro.facts.map((f) => (
              <div key={f.label}>
                <dt className="eyebrow text-ink-mute">{f.label}</dt>
                <dd className="mt-1.5 text-[0.95rem] text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <Link href="/about" className="group mt-10 inline-flex items-center gap-3 border-b border-ink pb-1 text-sm">
            More about me
            <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
