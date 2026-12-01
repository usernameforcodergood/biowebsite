"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { setMode } from "@/hooks/use-mode";

const DOORS = [
  {
    mode: "cv" as const,
    href: "/cv",
    eyebrow: "CV mode",
    title: ["Who I am", "professionally."],
    body: "Education, experience, skills, certifications and languages — for recruiters, employers and academic contacts.",
    cta: "Open the CV",
  },
  {
    mode: "developer" as const,
    href: "/developer",
    eyebrow: "Developer mode",
    title: ["What I can", "create."],
    body: "Real projects, services, the toolbox and a project request form — for clients, collaborators and developers.",
    cta: "Enter Developer mode",
  },
];

/** The fork in the trail: the same person, two ways in. */
export function ModeDoors() {
  return (
    <section aria-labelledby="doors-title" className="container-page pt-20 md:pt-28">
      <SectionLabel number="—">Two sides</SectionLabel>
      <h2 id="doors-title" className="display mt-5 max-w-[18ch] text-[clamp(2.25rem,4.5vw,3.75rem)]">
        One person, <span className="italic text-ink-soft">two ways in.</span>
      </h2>
      <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
        {DOORS.map((d, i) => (
          <Reveal key={d.mode} delay={i * 0.08}>
            <Link
              href={d.href}
              transitionTypes={[d.mode === "cv" ? "mode-cv" : "mode-developer"]}
              onClick={() => setMode(d.mode)}
              className={
                d.mode === "cv"
                  ? "group flex min-h-[22rem] flex-col justify-between rounded-[var(--radius-frame)] border border-line bg-paper-deep/50 p-7 text-ink transition-colors hover:bg-paper-deep md:p-10"
                  : "group flex min-h-[22rem] flex-col justify-between rounded-[var(--radius-frame)] bg-night p-7 text-bone transition-colors hover:bg-night-soft md:p-10"
              }
            >
              <span className="flex items-start justify-between gap-4">
                <span className={d.mode === "cv" ? "eyebrow text-ink-mute" : "eyebrow text-bone-mute"}>{d.eyebrow}</span>
                <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
              </span>
              <span>
                <span
                  className={
                    d.mode === "cv"
                      ? "display block text-[clamp(2.4rem,4.4vw,3.75rem)]"
                      : "block font-sans text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[0.98] font-medium tracking-[-0.045em]"
                  }
                >
                  {d.title[0]}{" "}
                  <span className={d.mode === "cv" ? "italic text-ink-soft" : "font-serif font-normal tracking-[-0.01em] italic"}>
                    {d.title[1]}
                  </span>
                </span>
                <span className={d.mode === "cv" ? "mt-5 block max-w-sm text-[0.95rem] text-ink-soft" : "mt-5 block max-w-sm text-[0.95rem] text-bone/70"}>
                  {d.body}
                </span>
                <span className="eyebrow mt-8 inline-block border-b border-current pb-1">{d.cta}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
