import { Reveal } from "@/components/animations/reveal";
import { processSteps } from "@/content/workshop";
import { cn } from "@/lib/utils";
import { Accent, display, Label } from "./type";

/**
 * Five waypoints on one line, the last one a summit. Horizontal on large
 * screens, a vertical trail on small ones.
 */
export function ProcessSection() {
  const last = processSteps.length - 1;

  return (
    <section aria-labelledby="process-title" className="container-page pt-28 md:pt-44">
      <Label number="06">How it works</Label>
      <h2 id="process-title" className={`${display} mt-6 max-w-[16ch] text-[clamp(2.5rem,5.6vw,5rem)]`}>
        From first message to <Accent>launch.</Accent>
      </h2>

      <ol className="mt-14 grid md:mt-20 lg:grid-cols-5 lg:gap-6">
        {processSteps.map((step, i) => (
          <li
            key={step.title}
            className={cn(
              "relative border-l border-night-line pb-12 pl-8 lg:border-t lg:border-l-0 lg:pt-10 lg:pb-0 lg:pl-0",
              i === last && "pb-0",
            )}
          >
            {i === last ? (
              <span
                aria-hidden
                className="absolute top-0.5 -left-[6px] size-0 border-x-[6px] border-b-[10px] border-x-transparent border-b-bone lg:-top-[6px] lg:left-0"
              />
            ) : (
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 -left-[5px] size-[9px] rounded-full border border-bone lg:-top-[5px] lg:left-0",
                  i === 0 ? "bg-bone" : "bg-night",
                )}
              />
            )}
            <Reveal delay={i * 0.06} y={16}>
              <p className="font-mono text-sm text-bone-mute">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-[1.35rem] leading-snug font-medium tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-bone/70">{step.detail}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
