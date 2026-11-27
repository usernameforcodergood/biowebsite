import { Reveal } from "@/components/animations/reveal";
import { Copy } from "@/components/ui/copy";
import { SectionLabel } from "@/components/ui/section-label";
import { currently } from "@/content/home";

/** A field log: what is in progress right now. Edit src/content/home.ts. */
export function CurrentlySection() {
  return (
    <section aria-labelledby="currently-title" className="container-page pt-24 md:pt-36">
      <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4 lg:col-span-5">
          <SectionLabel number="04">Field log</SectionLabel>
          <h2 id="currently-title" className="display mt-5 text-[clamp(2.25rem,4.5vw,3.75rem)]">
            Currently
          </h2>
          <p className="eyebrow mt-6 flex items-center gap-2 text-ink-mute">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-olive opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-olive" />
            </span>
            Updated {currently.updated}
          </p>
        </div>

        <dl className="border-t border-line md:col-span-8 lg:col-span-7">
          {currently.items.map((item, i) => (
            <Reveal
              key={`${item.label}-${i}`}
              delay={i * 0.05}
              y={16}
              className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[9rem_1fr] md:py-6"
            >
              <dt className="eyebrow pt-2 text-ink-mute">{item.label}</dt>
              <dd>
                <p className="font-serif text-[clamp(1.35rem,2.2vw,1.75rem)] leading-tight">
                  <Copy value={item.value} className="text-[0.8em]" />
                </p>
                {item.detail && <p className="mt-1 text-sm text-ink-soft">{item.detail}</p>}
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
