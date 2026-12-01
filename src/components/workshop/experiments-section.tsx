import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { projects } from "@/content/projects";
import { workshopProjects } from "@/content/workshop";
import { Accent, display, Label } from "./type";

/**
 * Everything in projects.ts that isn't featured as client-style work:
 * studies, practice builds and this site itself.
 */
export function ExperimentsSection() {
  const experiments = projects.filter((p) => !workshopProjects.includes(p.slug));
  if (!experiments.length) return null;

  return (
    <section id="experiments" aria-labelledby="experiments-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
        <div className="md:col-span-7">
          <Label number="05">Technical experiments</Label>
          <h2 id="experiments-title" className={`${display} mt-6 text-[clamp(2.5rem,5vw,4.25rem)]`}>
            Built to <Accent>learn.</Accent>
          </h2>
        </div>
        <p className="max-w-sm text-[0.975rem] leading-relaxed text-bone/70 md:col-span-4 md:col-start-9 md:justify-self-end">
          Studies, practice projects and personal builds — where most of what I know actually comes from.
        </p>
      </div>

      <ol className="mt-12 border-t border-night-line md:mt-16">
        {experiments.map((p) => (
          <li key={p.slug} className="border-b border-night-line">
            <Link
              href={`/projects/${p.slug}`}
              className="group grid gap-2 py-6 md:grid-cols-[4rem_1fr_16rem_9rem_1.5rem] md:items-baseline md:gap-6"
            >
              <span className="font-mono text-xs text-bone-mute">{p.number}</span>
              <span>
                <span className="block text-[clamp(1.35rem,2.2vw,1.85rem)] leading-tight font-medium tracking-[-0.03em] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5">
                  {p.title}
                </span>
                <span className="mt-1 block text-sm text-bone/65">{p.tagline}</span>
              </span>
              <span className="font-mono text-xs text-bone/70">{p.tags.slice(0, 3).join(" · ")}</span>
              <span className="eyebrow text-bone-mute">
                {p.status} · {p.year}
              </span>
              <ArrowRight
                className="hidden size-4 text-bone/50 transition-transform duration-500 group-hover:translate-x-1 group-hover:text-bone md:block"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
