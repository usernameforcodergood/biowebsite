import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProjectFrame } from "@/components/projects/project-frame";
import { SectionLabel } from "@/components/ui/section-label";
import { featuredProjects } from "@/content/projects";

export function WorkSection() {
  return (
    <section aria-labelledby="work-title" className="container-page pt-24 md:pt-36">
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div>
          <SectionLabel number="01">The Builder</SectionLabel>
          <h2 id="work-title" className="display mt-5 text-[clamp(2.25rem,4.5vw,3.75rem)]">
            Selected work
          </h2>
        </div>
        <Link
          href="/projects"
          className="group hidden items-center gap-2 font-serif text-lg text-ink-soft hover:text-ink sm:flex"
        >
          All projects
          <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>

      <div className="flex flex-col gap-20 md:gap-32">
        {featuredProjects.map((project, i) => (
          <ProjectFrame key={project.slug} project={project} priority={i === 0} />
        ))}
      </div>
    </section>
  );
}
