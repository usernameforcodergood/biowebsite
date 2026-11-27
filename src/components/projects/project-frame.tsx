import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { Copy } from "@/components/ui/copy";
import type { Project } from "@/types/content";
import { ProjectVisual } from "./project-visual";

/**
 * Toba's project frame: a landscape fills a large rounded frame and the
 * product floats on top of it. Title in serif below, small tags at right.
 */
export function ProjectFrame({ project, priority }: { project: Project; priority?: boolean }) {
  return (
    <Reveal>
      <article className="group" id={project.slug}>
        <Link
          href={`/projects/${project.slug}`}
          transitionTypes={["nav-forward"]}
          aria-label={`${project.title} — case study`}
          className="relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] bg-paper-deep sm:aspect-[16/10] lg:aspect-[16/9]"
        >
          <ProjectVisual project={project} priority={priority} hover />
          <span className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 md:top-6 md:right-6">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </Link>

        <div className="mt-5 flex flex-col gap-4 md:mt-6 md:flex-row md:items-start md:justify-between">
          <h3 className="max-w-[26ch] font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.15] tracking-tight">
            <span className="mr-3 align-top font-mono text-xs text-ink-mute">{project.number}</span>
            {project.title}: <Copy value={project.tagline} className="text-ink-soft" />
          </h3>
          <ProjectTags project={project} />
        </div>
      </article>
    </Reveal>
  );
}

export function ProjectTags({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap gap-2 md:justify-end md:pt-1.5" aria-label="Status and technologies">
      <li className="eyebrow rounded-full bg-ink px-3 py-1.5 text-paper">{project.status}</li>
      {project.tags
        .filter((t) => t !== "TODO")
        .map((tag) => (
          <li key={tag} className="eyebrow rounded-full bg-olive-tint px-3 py-1.5 text-forest">
            {tag}
          </li>
        ))}
    </ul>
  );
}
