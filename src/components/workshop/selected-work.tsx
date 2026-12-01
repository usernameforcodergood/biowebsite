import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { ProjectVisual } from "@/components/projects/project-visual";
import { getProject } from "@/content/projects";
import { workshopProjects } from "@/content/workshop";
import type { Project } from "@/types/content";
import { Accent, display, Label } from "./type";

/**
 * Real, finished work only — drawn from the same project data as /projects,
 * so there is one source of truth. Add a slug in content/workshop.ts to
 * feature another project here.
 */
export function SelectedWork() {
  const projects = workshopProjects.map(getProject).filter((p): p is Project => Boolean(p));
  if (!projects.length) return null;

  return (
    <section id="work" aria-labelledby="work-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
        <div className="md:col-span-7">
          <Label number="02">Selected work</Label>
          <h2 id="work-title" className={`${display} mt-6 text-[clamp(2.5rem,5.6vw,5rem)]`}>
            Things I&rsquo;ve <Accent>built.</Accent>
          </h2>
        </div>
        <div className="md:col-span-4 md:col-start-9 md:justify-self-end">
          <p className="max-w-sm text-[0.975rem] leading-relaxed text-bone/70">
            Real projects, live on the web. This list grows as new work is finished.
          </p>
          <Link
            href="/projects"
            className="group eyebrow mt-5 inline-flex items-center gap-2 border-b border-bone/30 pb-1 text-bone transition-colors hover:border-bone"
          >
            All work
            <ArrowRight className="size-3 transition-transform duration-500 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="mt-14 grid gap-16 md:mt-20 lg:grid-cols-2 lg:gap-8">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <article className="group">
              <Link
                href={`/projects/${p.slug}`}
                aria-label={`${p.title} — case study`}
                className="relative block aspect-[16/11] overflow-hidden rounded-[var(--radius-frame)] bg-night-soft"
              >
                <ProjectVisual project={p} hover sizes="(min-width: 1024px) 46vw, 100vw" />
              </Link>
              <div className="mt-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-6">
                  <h3 className="font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight">
                    {p.title}
                    <span className="block text-[0.95rem] leading-snug text-bone/70 font-sans mt-2 tracking-normal">
                      {p.tagline}
                    </span>
                  </h3>
                  <span className="eyebrow shrink-0 rounded-full bg-bone px-3 py-1.5 text-night">{p.status}</span>
                </div>
                <p className="eyebrow text-bone-mute">{p.role}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Built with">
                  {p.caseStudy.stack.slice(0, 5).map((t) => (
                    <li key={t} className="rounded-full border border-night-line px-3 py-1 text-xs text-bone/80">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
                  <Link
                    href={`/projects/${p.slug}`}
                    className="group/l eyebrow inline-flex items-center gap-2 text-bone hover:text-olive-tint"
                  >
                    Case study
                    <ArrowRight className="size-3 transition-transform duration-500 group-hover/l:translate-x-0.5" aria-hidden />
                  </Link>
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group/l eyebrow inline-flex items-center gap-2 text-bone hover:text-olive-tint"
                    >
                      Visit the live site
                      <ArrowUpRight className="size-3 transition-transform duration-500 group-hover/l:rotate-45" aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
