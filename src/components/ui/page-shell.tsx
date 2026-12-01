import { ViewTransition } from "react";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { cn } from "@/lib/utils";

/**
 * View-transition classes for every page: a cross-fade by default, and a
 * directional wipe when the visitor switches between CV and Developer mode.
 */
export const pageTransition = {
  enter: { "mode-cv": "mode-enter-cv", "mode-developer": "mode-enter-developer", default: "page" },
  exit: { "mode-cv": "mode-exit", "mode-developer": "mode-exit", default: "page" },
};

/** Wraps every page so route changes cross-fade (see globals.css `.page`). */
export function PageShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ViewTransition enter={pageTransition.enter} exit={pageTransition.exit} default="none">
      <div className={cn("pb-24 md:pb-36", className)}>{children}</div>
    </ViewTransition>
  );
}

/** Toba-style page opener: small label, large serif title, optional lede. */
export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string[];
  lede?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="container-page pt-14 pb-12 md:pt-24 md:pb-20">
      <Reveal y={12}>
        <p className="eyebrow mb-8 flex items-center gap-3 text-ink-mute md:mb-10">
          <span className="inline-block size-1.5 rounded-full bg-olive" aria-hidden />
          {eyebrow}
        </p>
      </Reveal>
      <h1 className="display max-w-[20ch] text-[clamp(2.5rem,6vw,5.5rem)]">
        <SplitWords lines={title} lineClassName="[&:nth-child(2)]:italic [&:nth-child(2)]:text-ink-soft" />
      </h1>
      {lede && (
        <Reveal delay={0.3} y={16}>
          <p className="mt-8 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft md:mt-10">{lede}</p>
        </Reveal>
      )}
      {children}
    </header>
  );
}
