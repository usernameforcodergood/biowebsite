import { cn } from "@/lib/utils";

/**
 * Workshop typography: a tight grotesk headline with one word set in italic
 * serif — the two typefaces the rest of the site already uses.
 */
export const display = "font-sans font-medium tracking-[-0.045em] leading-[0.98]";

export function Accent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <em className={cn("font-serif font-normal tracking-[-0.01em] italic", className)}>{children}</em>;
}

/** Numbered section marker for the night palette, e.g. "(02) — What I can build". */
export function Label({ number, children, className }: { number: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3 text-bone-mute", className)}>
      <span>({number})</span>
      <span aria-hidden className="h-px w-8 bg-current opacity-50" />
      <span>{children}</span>
    </p>
  );
}
