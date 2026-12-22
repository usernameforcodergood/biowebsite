import Image from "next/image";
import Link from "next/link";
import { ProjectFacts } from "@/components/projects/facts";
import { ProjectLinks } from "@/components/projects/links";
import { ProjectPicture } from "@/components/projects/picture";
import { getProject, projects } from "@/content/projects";
import type { Project } from "@/types/content";

/** The three projects that get a block of their own, each with its own layout. */
const FEATURED = ["ourway", "monothessaloniki", "grec-restaurant"];

function Highlight({ project }: { project: Project }) {
  if (!project.highlight) return null;
  return (
    <div className="border-l-2 border-verdigris pl-5">
      <h4 className="font-medium text-bone">{project.highlight.title}</h4>
      <p className="mt-1.5 text-bone-soft">{project.highlight.text}</p>
    </div>
  );
}

function Title({ project }: { project: Project }) {
  return (
    <>
      <h3 className="title-xl">
        {project.caseStudy ? (
          <Link href={`/projects/${project.slug}`} className="hover:text-verdigris">
            {project.title}
          </Link>
        ) : (
          project.title
        )}
      </h3>
      <p className="lede mt-5 max-w-[34ch]">{project.purpose}</p>
    </>
  );
}

/** Around a picture: it leads to the case study too, if there is one. */
function PictureLink({ project, className, children }: { project: Project; className: string; children: React.ReactNode }) {
  if (!project.caseStudy) return <div className={className}>{children}</div>;
  return (
    <Link href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden className={className}>
      {children}
    </Link>
  );
}

/** Wide picture from the left edge of the screen, the phone layout beside it. */
function OurWay({ project }: { project: Project }) {
  return (
    <article className="pb-24 md:pb-36">
      <div className="grid items-end gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] lg:gap-x-10 lg:pr-[clamp(1.25rem,4.5vw,4.5rem)]">
        <PictureLink project={project} className="project-frame reveal block">
          <ProjectPicture project={project} sizes="(min-width: 64rem) 76vw, 100vw" className="aspect-[16/10] lg:rounded-r-[4px]" />
        </PictureLink>
        {project.phone && (
          <Image
            src={project.phone.src}
            alt={project.phone.alt}
            width={project.phone.width}
            height={project.phone.height}
            sizes="13rem"
            className="hidden w-52 rounded-[4px] lg:block"
          />
        )}
      </div>
      <div className="container-page mt-10 grid gap-x-10 gap-y-10 lg:mt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Title project={project} />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-4">
          <Highlight project={project} />
          <ProjectLinks project={project} withCaseStudy />
        </div>
        <ProjectFacts project={project} className="lg:col-span-3" />
      </div>
    </article>
  );
}

/** The board lies on a table and lifts towards you. */
function Monothessaloniki({ project }: { project: Project }) {
  return (
    <article className="overflow-clip bg-plate py-20 md:py-28">
      <div className="container-page grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
        <PictureLink project={project} className="board-table block lg:order-last lg:col-span-7 lg:-mr-[6vw]">
          <ProjectPicture project={project} sizes="(min-width: 64rem) 60vw, 96vw" className="board overflow-visible" />
        </PictureLink>
        <div className="flex flex-col gap-9 lg:col-span-5">
          <div>
            <Title project={project} />
          </div>
          <Highlight project={project} />
          <ProjectLinks project={project} withCaseStudy />
          <ProjectFacts project={project} className="max-w-md" />
        </div>
      </div>
    </article>
  );
}

/** Text first, then the page itself, set in from the left. */
function Grec({ project }: { project: Project }) {
  return (
    <article className="container-page py-24 md:py-36">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Title project={project} />
        </div>
        <div className="flex flex-col justify-end gap-8 lg:col-span-5">
          <Highlight project={project} />
          <ProjectLinks project={project} withCaseStudy />
        </div>
        <ProjectFacts project={project} className="self-end lg:col-span-3" />
        <PictureLink project={project} className="project-frame reveal order-first block lg:order-none lg:col-span-9">
          <ProjectPicture project={project} sizes="(min-width: 64rem) 68vw, 92vw" className="aspect-[16/9.4] rounded-[4px]" />
        </PictureLink>
      </div>
    </article>
  );
}

export function SelectedWork() {
  const [ourway, monothessaloniki, grec] = FEATURED.map((slug) => getProject(slug)!);
  const others = projects.filter((p) => !FEATURED.includes(p.slug));

  return (
    <section id="work" aria-labelledby="work-title" className="relative z-20 bg-graphite">
      <div className="container-page pt-24 pb-14 md:pt-36 md:pb-20">
        <h2 id="work-title" className="title-lg">
          Selected projects
        </h2>
        <p className="lede mt-4 max-w-[46ch]">
          Individual projects. Each case study covers the problem, the decisions and what went wrong.
        </p>
      </div>

      <OurWay project={ourway} />
      <Monothessaloniki project={monothessaloniki} />
      <Grec project={grec} />

      <div className="container-page pb-28 md:pb-40">
        <h3 className="title-md">Also</h3>
        <ul className="mt-6">
          {others.map((p) => (
            <li key={p.slug} className="grid gap-x-10 gap-y-3 border-t border-line py-7 lg:grid-cols-12">
              <h4 className="title-md lg:col-span-4">
                {p.caseStudy ? (
                  <Link href={`/projects/${p.slug}`} className="hover:text-verdigris">
                    {p.title}
                  </Link>
                ) : (
                  p.title
                )}
              </h4>
              <div className="lg:col-span-5">
                <p className="text-bone-soft">{p.purpose}</p>
                {p.caseStudy && (
                  <div className="mt-4">
                    <ProjectLinks project={p} withCaseStudy />
                  </div>
                )}
              </div>
              <p className="text-[0.9688rem] text-bone-mute lg:col-span-3">
                {p.status}, {p.year}. {p.statusNote}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
