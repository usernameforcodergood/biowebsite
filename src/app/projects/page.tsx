import type { Metadata } from "next";
import Link from "next/link";
import { ProjectFrame } from "@/components/projects/project-frame";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Projects by Nikolaos Chantziaras: the OurWay and Grec Restaurant websites, the Monothessaloniki Java board game, and more.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="(01) — The Builder"
        title={["Selected work,", "built to be used."]}
        lede="Websites for real places, a desktop game in Java, and the experiments in between. Each one comes with notes on how it was made."
      >
        {/* Index — Next Figures style */}
        <nav aria-label="Project index" className="mt-14 md:mt-20">
          <ol className="border-t border-line">
            {projects.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link
                  href={`#${p.slug}`}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-4 md:grid-cols-[4rem_1fr_14rem_5rem] md:py-5"
                >
                  <span className="eyebrow text-ink-mute">{p.number}</span>
                  <span className="font-serif text-[clamp(1.35rem,2.4vw,2rem)] leading-tight transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                    {p.title}
                  </span>
                  <span className="eyebrow hidden text-ink-mute md:block">{p.tags.slice(0, 3).join(" · ")}</span>
                  <span className="eyebrow text-right text-ink-mute">{p.year}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </PageHeader>

      <div className="container-page flex flex-col gap-20 pt-8 md:gap-32">
        {projects.map((project, i) => (
          <ProjectFrame key={project.slug} project={project} priority={i === 0} />
        ))}
      </div>
    </PageShell>
  );
}
