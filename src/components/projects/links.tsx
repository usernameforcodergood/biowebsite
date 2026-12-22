import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types/content";

/** Case study, live site and source: only the ones that exist. */
export function ProjectLinks({ project, withCaseStudy = false }: { project: Project; withCaseStudy?: boolean }) {
  const { live, source } = project.links ?? {};
  const external = [...(live ? [live] : []), ...(source ? [{ label: "Source code", href: source }] : [])];

  return (
    <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
      {withCaseStudy && project.caseStudy && (
        <li>
          <Link href={`/projects/${project.slug}`} className="link font-medium">
            Read the case study<span className="sr-only">: {project.title}</span>
          </Link>
        </li>
      )}
      {external.map((l) => (
        <li key={l.href}>
          <a href={l.href} className="link inline-flex items-center gap-1.5 text-bone-soft">
            {l.label}
            {l.label === "Source code" && <span className="sr-only"> of {project.title}</span>}
            <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
