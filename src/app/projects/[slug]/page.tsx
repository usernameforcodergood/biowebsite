import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { ProjectTags } from "@/components/projects/project-frame";
import { ProjectVisual } from "@/components/projects/project-visual";
import { Copy } from "@/components/ui/copy";
import { PageShell } from "@/components/ui/page-shell";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: `${project.title}: ${project.tagline}. ${project.role}.`,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.tagline,
      images: [project.screen?.src ?? project.backdrop.src],
    },
  };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <div className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-6 md:py-14">
        <h2 className="font-serif text-xl text-ink-mute italic md:col-span-4">{label}</h2>
        <div className="text-[clamp(1.1rem,1.7vw,1.4rem)] leading-[1.5] text-ink md:col-span-8">{children}</div>
      </div>
    </Reveal>
  );
}

/**
 * `params` is read inside a Suspense boundary so navigations stay instant
 * (Cache Components). Every slug is prerendered, so the fallback is never
 * seen in production.
 */
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const cs = project.caseStudy;
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <PageShell>
      <article>
        <header className="container-page pt-12 pb-10 md:pt-20 md:pb-14">
          <Link
            href="/projects"
            transitionTypes={["nav-back"]}
            className="group eyebrow inline-flex items-center gap-2 text-ink-mute hover:text-ink"
          >
            <ArrowLeft className="size-3.5 transition-transform duration-500 group-hover:-translate-x-1" aria-hidden />
            All work
          </Link>

          <p className="eyebrow mt-10 text-ink-mute">
            ({project.number}) — Case study · {project.year}
          </p>
          <h1 className="display mt-5 text-[clamp(3rem,9vw,8rem)]">
            <SplitWords lines={[project.title]} />
          </h1>
          <Reveal delay={0.25} y={14} className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl font-serif text-[clamp(1.35rem,2.4vw,2rem)] leading-snug text-ink-soft italic">
              <Copy value={project.tagline} />
            </p>
            <ProjectTags project={project} />
          </Reveal>
        </header>

        <div className="container-page">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] bg-paper-deep sm:aspect-[16/10] lg:aspect-[16/9]">
            <ProjectVisual project={project} priority />
          </div>

          {/* Meta table, Toba-style */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-4 md:py-14">
            <div>
              <dt className="eyebrow text-ink-mute">Role</dt>
              <dd className="mt-2 text-[0.95rem]">{project.role}</dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-mute">Year</dt>
              <dd className="mt-2 text-[0.95rem]">{project.year}</dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-mute">Status</dt>
              <dd className="mt-2 text-[0.95rem]">{project.status}</dd>
            </div>
            <div>
              <dt className="eyebrow text-ink-mute">Links</dt>
              <dd className="mt-2 flex flex-col gap-1 text-[0.95rem]">
                {project.url && (
                  <a href={project.url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
                    Live site <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                )}
                {project.repo && (
                  <a href={project.repo} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
                    Source code <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                )}
                {!project.url && !project.repo && <span className="text-ink-mute">—</span>}
              </dd>
            </div>
          </dl>

          <Row label="Overview">
            <p>
              <Copy value={cs.overview} />
            </p>
          </Row>
          <Row label="The objective">
            <p>
              <Copy value={cs.objective} />
            </p>
          </Row>
          <Row label="My contribution">
            <p>
              <Copy value={cs.contribution} />
            </p>
          </Row>
          <Row label="Built with">
            <ul className="flex flex-wrap gap-2">
              {cs.stack.map((s) => (
                <li key={s} className="eyebrow rounded-full border border-line px-3 py-1.5 text-ink-soft">
                  {s}
                </li>
              ))}
            </ul>
          </Row>
          <Row label="Technical highlights">
            <ol className="flex flex-col gap-5">
              {cs.highlights.map((h, i) => (
                <li key={h} className="grid grid-cols-[2.5rem_1fr] gap-2">
                  <span className="eyebrow pt-2 text-ink-mute">{String(i + 1).padStart(2, "0")}</span>
                  <span>{h}</span>
                </li>
              ))}
            </ol>
          </Row>

          {cs.gallery && cs.gallery.length > 0 && (
            <div className="grid grid-cols-6 gap-4 border-t border-line py-10 md:gap-6 md:py-14">
              {cs.gallery.map((photo, i) => (
                <figure
                  key={photo.src}
                  className={i === 0 ? "col-span-3 md:col-span-2" : i === 1 ? "col-span-3 md:col-span-2 md:mt-24" : "col-span-6 md:col-span-2"}
                >
                  <Reveal delay={i * 0.08}>
                    <div
                      className="relative overflow-hidden rounded-xl bg-paper-deep"
                      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                    >
                      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 30vw, 50vw" quality={75} className="object-cover" />
                    </div>
                  </Reveal>
                  {photo.credit && <figcaption className="eyebrow mt-3 text-ink-mute">{photo.credit}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          <Row label="Process">
            <p>
              <Copy value={cs.process} />
            </p>
          </Row>
          <Row label="Challenges & solutions">
            <p>
              <Copy value={cs.challenges} />
            </p>
          </Row>
          <Row label="Results & lessons">
            <p>
              <Copy value={cs.lessons} />
            </p>
          </Row>
        </div>
      </article>

      {/* Next project */}
      <nav aria-label="Next project" className="container-page pt-12 md:pt-20">
        <Link
          href={`/projects/${next.slug}`}
          transitionTypes={["nav-forward"]}
          className="group relative block overflow-hidden rounded-[var(--radius-frame)] bg-night text-bone"
        >
          <Image
            src={next.backdrop.src}
            alt=""
            fill
            sizes="(min-width: 1408px) 1312px, 100vw"
            quality={60}
            className="object-cover opacity-50 transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-105"
          />
          <div className="relative flex min-h-[16rem] flex-col justify-between gap-10 p-6 sm:p-10 md:min-h-[22rem] md:p-14">
            <p className="eyebrow text-bone/80">Next project — {next.number}</p>
            <p className="display flex items-end justify-between gap-6 text-[clamp(2.5rem,7vw,6rem)]">
              {next.title}
              <ArrowRight className="mb-3 size-8 shrink-0 transition-transform duration-500 group-hover:translate-x-2 md:size-12" aria-hidden />
            </p>
          </div>
        </Link>
      </nav>
    </PageShell>
  );
}
