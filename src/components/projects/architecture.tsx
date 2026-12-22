import type { Architecture } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * One path through a system, drawn as steps that move between lanes. On small
 * screens the lanes become a label on each step, in a single column.
 */
export function ArchitectureDiagram({ architecture }: { architecture: Architecture }) {
  const { lanes, steps } = architecture;
  return (
    <div className="diagram" style={{ "--lanes": lanes.length } as React.CSSProperties}>
      <div aria-hidden className="diagram-lanes">
        {lanes.map((lane) => (
          <p key={lane}>{lane}</p>
        ))}
      </div>
      <ol className="diagram-steps">
        {steps.map((step, i) => {
          const next = steps[i + 1];
          const span = next ? Math.abs(next.lane - step.lane) + 1 : 1;
          return (
            <li key={step.title} style={{ "--lane": step.lane + 1, "--row": i * 2 + 1 } as React.CSSProperties}>
              <div className="diagram-step">
                <p className="text-sm text-verdigris lg:sr-only">{lanes[step.lane]}</p>
                <p className="font-medium">{step.title}</p>
                <p className="mt-1 text-[0.9375rem] leading-snug text-bone-mute">{step.detail}</p>
              </div>
              {next && (
                <span
                  aria-hidden
                  className={cn(
                    "diagram-link",
                    next.lane > step.lane && "diagram-link-right",
                    next.lane < step.lane && "diagram-link-left",
                  )}
                  style={
                    {
                      "--from": Math.min(step.lane, next.lane) + 1,
                      "--span": span,
                      "--row": i * 2 + 2,
                    } as React.CSSProperties
                  }
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
