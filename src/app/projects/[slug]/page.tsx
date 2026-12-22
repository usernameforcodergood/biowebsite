import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArchitectureDiagram } from "@/components/projects/architecture";
import { ProjectFacts } from "@/components/projects/facts";
import { ProjectLinks } from "@/components/projects/links";
import { ProjectPicture } from "@/components/projects/picture";
import { PageShell } from "@/components/ui/page-shell";
import { caseStudies, getProject } from "@/content/projects";

export function generateStaticParams() {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.caseStudy) return {};
  return {
    title: `${project.title}, case study`,
    description: project.purpose,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: `${project.title}, case study`, description: project.purpose, url: `/projects/${project.slug}` },
  };
}

/**
 * The slug is read inside Suspense so navigation stays instant. Every case
 * study is prerendered, so visitors don't see the fallback.
 */
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <PageShell>
      <Suspense fallback={<div className="min-h-svh" />}>
        <CaseStudyPage params={params} />
      </Suspense>
    </PageShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="container-page grid gap-x-10 gap-y-7 border-line py-14 md:py-20 lg:grid-cols-12">
      <h2 className="title-lg lg:col-span-4">{title}</h2>
      <div className="lg:col-span-7">{children}</div>
    </section>
  );
}

async function CaseStudyPage({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const project = getProject(slug);
  const study = project?.caseStudy;
  if (!project || !study) notFound();

  const next = caseStudies[(caseStudies.findIndex((p) => p.slug === slug) + 1) % caseStudies.length];
  const isObject = project.picture?.width === project.picture?.height;

  return (
    <article>
      <header className="container-page pt-36 pb-12 md:pt-52 md:pb-16">
        <h1 className="case-title">{project.title}</h1>
        <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <p className="lede max-w-[40ch] lg:col-span-7">{project.purpose}</p>
          <div className="lg:col-span-5 lg:justify-self-end lg:self-end">
            <ProjectLinks project={project} />
          </div>
        </div>
      </header>

      {project.picture && (
        <figure className="container-page">
          <ProjectPicture
            project={project}
            sizes="(min-width: 100rem) 91rem, 92vw"
            preload
            className={isObject ? "mx-auto max-w-[56rem]" : "rounded-[4px]"}
          />
          {project.picture.caption && (
            <figcaption className="mt-3 text-[0.9375rem] text-bone-mute">{project.picture.caption}</figcaption>
          )}
        </figure>
      )}

      <div className="container-page pt-14 md:pt-20">
        <ProjectFacts project={project} className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4" />
      </div>

      <Section title="The problem">
        <div className="lede flex flex-col gap-5">
          {study.problem.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
      </Section>

      <Section title="What I did">
        <div className="flex max-w-[62ch] flex-col gap-5 text-bone-soft">
          {study.contribution.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
      </Section>

      <section className="mt-10 bg-smoke py-16 md:py-24">
        <div className="container-page">
          <h2 className="title-lg">{study.architecture.title}</h2>
          <p className="lede mt-4 max-w-[52ch]">{study.architecture.intro}</p>
          <div className="mt-12">
            <ArchitectureDiagram architecture={study.architecture} />
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-32">
        <h2 className="title-lg">Decisions</h2>
        <ul className="mt-10">
          {study.decisions.map((d) => (
            <li key={d.title} className="grid gap-x-10 gap-y-4 border-t border-line py-9 lg:grid-cols-12">
              <h3 className="title-md max-w-[22ch] lg:col-span-4">{d.title}</h3>
              <div className="lg:col-span-7">
                <p className="max-w-[62ch] text-bone-soft">{d.text}</p>
                {d.excerpt && (
                  <figure className="mt-6">
                    <pre tabIndex={0} aria-label={`Code from ${d.excerpt.file}`} className="overflow-x-auto rounded-[4px] bg-plate p-5 font-mono text-sm leading-relaxed">
                      <code>{d.excerpt.code}</code>
                    </pre>
                    <figcaption className="mt-2 text-[0.9375rem] text-bone-mute">
                      From <span className="font-mono text-sm">{d.excerpt.file}</span>
                    </figcaption>
                  </figure>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-plate">
        <div className="container-page py-20 md:py-28">
          <h2 className="title-lg">What was difficult</h2>
          <ul className="mt-10 flex flex-col gap-14">
            {study.difficulties.map((d) => (
              <li key={d.title} className="grid gap-x-10 gap-y-5 lg:grid-cols-12">
                <h3 className="title-md max-w-[20ch] lg:col-span-4">{d.title}</h3>
                <p className="text-bone-soft lg:col-span-4">{d.problem}</p>
                <p className="border-l-2 border-verdigris pl-5 lg:col-span-4">{d.solution}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section title="Where it stands">
        <p className="lede">{study.state}</p>
      </Section>

      <nav aria-label="More projects" className="border-t border-line">
        <Link href={`/projects/${next.slug}`} className="group block">
          <div className="container-page flex flex-col gap-3 py-16 md:py-24">
            <span className="text-bone-mute">Next project</span>
            <span className="title-xl transition-colors group-hover:text-verdigris">{next.title}</span>
          </div>
        </Link>
      </nav>
    </article>
  );
}
