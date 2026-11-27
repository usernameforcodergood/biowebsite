import Image from "next/image";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * The landscape-plus-screen composition shared by project frames and case
 * study heroes. Fills its (relatively positioned) parent.
 */
export function ProjectVisual({
  project,
  priority,
  sizes = "(min-width: 1408px) 1312px, 100vw",
  hover,
}: {
  project: Project;
  priority?: boolean;
  sizes?: string;
  /** Enable the group-hover lift used on linked frames. */
  hover?: boolean;
}) {
  return (
    <>
      <Image
        src={project.backdrop.src}
        alt=""
        fill
        sizes={sizes}
        quality={75}
        {...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : {})}
        className={cn(
          "object-cover",
          hover && "transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]",
        )}
      />
      <div
        aria-hidden
        className={cn("absolute inset-0 bg-night/10", hover && "transition-colors duration-700 group-hover:bg-night/0")}
      />

      {project.screen ? (
        <div className="absolute inset-x-[7%] top-[14%] bottom-0 sm:inset-x-[9%] sm:top-[11%] lg:inset-x-[11%]">
          <div
            className={cn(
              "relative h-full overflow-hidden rounded-t-xl bg-night shadow-[0_30px_80px_-20px_rgba(15,17,15,0.55)] ring-1 ring-night/10",
              hover && "transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:-translate-y-3",
            )}
          >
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
              {...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : {})}
              className="w-full object-cover object-top"
            />
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center p-8 text-center text-bone">
          <div>
            <p className="eyebrow mb-4 text-bone/80">Screens coming soon</p>
            <p className="display text-[clamp(2rem,4.5vw,3.75rem)]">{project.title}</p>
            <p className="eyebrow mt-4 text-bone/70">{project.tags.join(" · ")}</p>
          </div>
        </div>
      )}
    </>
  );
}
