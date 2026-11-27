import { cn } from "@/lib/utils";

/** Numbered section marker, e.g. "(01) — Selected work". */
export function SectionLabel({
  number,
  children,
  className,
}: {
  number: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("eyebrow flex items-center gap-3 text-ink-mute", className)}>
      <span>({number})</span>
      <span aria-hidden className="h-px w-8 bg-current opacity-50" />
      <span>{children}</span>
    </p>
  );
}
