import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { Copy } from "@/components/ui/copy";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Toba's project frame: a landscape fills a large rounded frame and the
 * product floats on top of it. Title in serif below, small tags at right.
 */
export function ProjectFrame({ project, priority }: { project: Project; priority?: boolean }) {
  const placeholder = project.status === "Placeholder";
  const href = `/projects/${project.slug}`;

  return (
    <Reveal>
      <article className="group">
        <Link
          href={href}
          aria-label={`${project.title} — ${placeholder ? "placeholder" : "case study"}`}
          className="relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] bg-paper-deep sm:aspect-[16/10] lg:aspect-[16/9]"
        >
          <Image
            src={project.backdrop.src}
            alt=""
            fill
            sizes="(min-width: 1408px) 1312px, 100vw"
            quality={75}
            {...(priority ? { fetchPriority: "high" as const } : {})}
            className={cn(
              "object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]",
              placeholder && "grayscale-[0.6]",
            )}
          />
          <div aria-hidden className="absolute inset-0 bg-night/10 transition-colors duration-700 group-hover:bg-night/0" />

          {project.screen ? (
            <div className="absolute inset-x-[7%] top-[14%] bottom-0 sm:inset-x-[9%] sm:top-[11%] lg:inset-x-[11%]">
              <div className="relative h-full overflow-hidden rounded-t-xl bg-night shadow-[0_30px_80px_-20px_rgba(15,17,15,0.55)] ring-1 ring-night/10 transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:-translate-y-3">
                <div className="flex h-7 items-center gap-1.5 bg-[#eceae4] px-3" aria-hidden>
                  <span className="size-2 rounded-full bg-[#d4d1c8]" />
                  <span className="size-2 rounded-full bg-[#d4d1c8]" />
                  <span className="size-2 rounded-full bg-[#d4d1c8]" />
                  {project.url && (
                    <span className="mx-auto font-mono text-[0.625rem] text-ink-mute">
                      {project.url.replace(/^https?:\/\//, "")}
                    </span>
                  )}
                </div>
                <Image
                  src={project.screen.src}
                  alt={project.screen.alt}
                  width={project.screen.width}
                  height={project.screen.height}
                  sizes="(min-width: 1024px) 78vw, 86vw"
                  quality={90}
                  className="w-full object-cover object-top"
                />
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 grid place-items-center p-8 text-center text-bone">
              <div>
                <p className="eyebrow mb-4 text-bone/70">
                  {placeholder ? "Frame reserved" : "Screens coming soon"}
                </p>
                <p className="display text-[clamp(2rem,4.5vw,3.75rem)]">{project.title}</p>
              </div>
            </div>
          )}

          <span className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 group-hover:opacity-100 md:top-6 md:right-6">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </Link>

        <div className="mt-5 flex flex-col gap-4 md:mt-6 md:flex-row md:items-start md:justify-between">
          <h3 className="max-w-[26ch] font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.15] tracking-tight">
            <span className="mr-3 align-top font-mono text-xs text-ink-mute">{project.number}</span>
            {project.title}: <Copy value={project.tagline} className="text-ink-soft" />
          </h3>
          <ul className="flex flex-wrap gap-2 md:justify-end md:pt-1.5" aria-label="Tags">
            <li className="eyebrow rounded-full bg-ink px-3 py-1.5 text-paper">{project.status}</li>
            {project.tags
              .filter((t) => t !== "TODO")
              .map((tag) => (
                <li key={tag} className="eyebrow rounded-full bg-olive-tint px-3 py-1.5 text-forest">
                  {tag}
                </li>
              ))}
          </ul>
        </div>
      </article>
    </Reveal>
  );
}
