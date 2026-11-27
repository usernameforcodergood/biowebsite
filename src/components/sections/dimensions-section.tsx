import Image from "next/image";
import { Reveal } from "@/components/animations/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { dimensions } from "@/content/home";

/**
 * Thinker / Builder / Explorer as an editorial index. On pointer devices a
 * photograph slides in beside the row being read; on touch it sits inline.
 */
export function DimensionsSection() {
  return (
    <section aria-labelledby="dimensions-title" className="container-page pt-24 md:pt-36">
      <SectionLabel number="02">Technology & interests</SectionLabel>
      <h2 id="dimensions-title" className="display mt-5 max-w-[18ch] text-[clamp(2.25rem,4.5vw,3.75rem)]">
        Three ways of looking at <span className="italic">the same curiosity.</span>
      </h2>

      <ol className="mt-12 border-t border-line md:mt-16">
        {dimensions.map((d, i) => (
          <li key={d.id} className="border-b border-line">
            <Reveal delay={i * 0.06}>
              <div className="group relative grid gap-5 py-8 md:grid-cols-12 md:items-center md:gap-6 md:py-10">
                <span className="eyebrow text-ink-mute md:col-span-1">({d.numeral})</span>
                <h3 className="display text-[clamp(2.25rem,5vw,4.5rem)] transition-transform duration-700 ease-[var(--ease-out-expo)] md:col-span-5 md:group-hover:translate-x-3">
                  {d.title}
                </h3>
                <div className="md:col-span-4">
                  <p className="text-[0.95rem] leading-relaxed text-ink-soft">{d.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                    {d.topics.map((t) => (
                      <li key={t} className="eyebrow text-ink-mute">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl md:col-span-2 md:aspect-[4/5] md:[clip-path:inset(0_0_100%_0_round_0.75rem)] md:transition-[clip-path] md:duration-700 md:ease-[var(--ease-out-expo)] md:group-hover:[clip-path:inset(0_0_0%_0_round_0.75rem)]">
                  <Image
                    src={d.image.src}
                    alt={d.image.alt}
                    fill
                    sizes="(min-width: 768px) 14vw, 100vw"
                    quality={60}
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
