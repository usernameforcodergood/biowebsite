import type { Project } from "@/types/content";

/** Status, year, role and stack: the short facts about a project. */
export function ProjectFacts({ project, className }: { project: Project; className?: string }) {
  const facts = [
    { label: "Status", value: `${project.status}. ${project.statusNote}` },
    { label: "Year", value: project.year },
    { label: "My part", value: project.role },
    { label: "Built with", value: project.stack.join(", ") },
  ];
  return (
    <dl className={className}>
      {facts.map((fact) => (
        <div key={fact.label} className="border-t border-line py-3.5">
          <dt className="text-sm text-bone-mute">{fact.label}</dt>
          <dd className="mt-0.5 text-[0.9688rem] leading-snug text-bone-soft">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
