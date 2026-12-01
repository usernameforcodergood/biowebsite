import { ArrowDown } from "lucide-react";
import { Reveal } from "@/components/animations/reveal";
import { serviceCategories, somethingElse } from "@/content/workshop";
import type { ServiceCategory } from "@/types/content";
import { PreselectLink } from "./preselect";
import { Accent, display, Label } from "./type";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * An editorial index rather than a grid of cards: each category is one row
 * with what it is, the problem it solves, examples, and what's included.
 */
export function ServicesSection() {
  const total = pad(serviceCategories.length);

  return (
    <section id="services" aria-labelledby="services-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
        <div className="md:col-span-8">
          <Label number="03">What I can build</Label>
          <h2 id="services-title" className={`${display} mt-6 text-[clamp(2.5rem,5.6vw,5rem)]`}>
            Ideas and problems, turned into <Accent>working</Accent> tools.
          </h2>
        </div>
        <p className="max-w-sm text-[0.975rem] leading-relaxed text-bone/70 md:col-span-4 md:justify-self-end">
          You don&rsquo;t need to know which of these you need. Describe the outcome you&rsquo;re after, and I&rsquo;ll work
          out the right shape for it.
        </p>
      </div>

      <div className="mt-14 border-b border-night-line md:mt-20">
        {serviceCategories.map((c, i) => (
          <ServiceRow key={c.id} category={c} number={pad(i + 1)} total={total} />
        ))}

        <Reveal>
          <div className="grid gap-8 border-t border-night-line py-14 md:grid-cols-12 md:items-end md:gap-6 md:py-20">
            <h3 className={`${display} text-[clamp(2.6rem,5.2vw,4.75rem)] md:col-span-6`}>
              {somethingElse.title[0]} <Accent>{somethingElse.title[1]}</Accent>
            </h3>
            <div className="md:col-span-5 md:col-start-8">
              <p className="text-[1.05rem] leading-relaxed text-bone/75">{somethingElse.body}</p>
              <PreselectLink
                needs={["other"]}
                className="mt-6 h-11 rounded-full bg-bone px-5 font-mono text-xs tracking-[0.12em] text-night uppercase transition-colors hover:bg-olive-tint"
              >
                {somethingElse.cta}
                <ArrowDown className="size-3.5 transition-transform duration-500 group-hover:translate-y-0.5" aria-hidden />
              </PreselectLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ServiceRow({ category: c, number, total }: { category: ServiceCategory; number: string; total: string }) {
  const titleId = `service-${c.id}`;

  return (
    <Reveal>
      <article
        aria-labelledby={titleId}
        className="grid gap-10 border-t border-night-line py-14 md:grid-cols-12 md:gap-6 md:py-20"
      >
        <div className="md:col-span-5">
          <p className="flex items-baseline gap-3 font-mono" aria-hidden>
            <span className="text-outline text-[clamp(2.75rem,5vw,4.5rem)] leading-none text-bone/45">{number}</span>
            <span className="eyebrow text-bone-mute">/ {total}</span>
          </p>
          <h3 id={titleId} className={`${display} mt-6 text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.02]`}>
            {c.title[0]} <Accent>{c.title[1]}</Accent>
          </h3>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-bone/80">{c.summary}</p>
          <PreselectLink
            needs={c.needs}
            className="eyebrow mt-7 border-b border-bone/30 pb-1 text-bone transition-colors hover:border-bone"
          >
            Start a project like this
            <ArrowDown className="size-3 transition-transform duration-500 group-hover:translate-y-0.5" aria-hidden />
          </PreselectLink>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 sm:gap-8 md:col-span-6 md:col-start-7">
          <div>
            <h4 className="eyebrow text-bone-mute">The problem it solves</h4>
            <p className="mt-4 text-[0.975rem] leading-relaxed text-bone/75">{c.solves}</p>
          </div>
          <div>
            <h4 className="eyebrow text-bone-mute">For example</h4>
            <ul className="mt-4 flex flex-col gap-3">
              {c.examples.map((e) => (
                <li key={e} className="flex gap-3 text-[0.975rem] leading-snug text-bone/75">
                  <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-bone/40" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <div className="sm:col-span-2">
            <h4 className="eyebrow text-bone-mute">Includes</h4>
            <ul className="mt-4 flex flex-wrap gap-2">
              {c.includes.map((item) => (
                <li key={item} className="rounded-full border border-night-line px-3.5 py-1.5 text-sm text-bone/85">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
