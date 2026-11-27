import { cn, isTodo, stripTodo } from "@/lib/utils";

/**
 * Renders a content string. Placeholders ("TODO: …") get a visibly distinct
 * treatment so they are impossible to mistake for real copy.
 */
export function Copy({ value, className }: { value: string; className?: string }) {
  if (isTodo(value)) {
    return (
      <span
        className={cn(
          "inline-flex items-baseline gap-2 border-b border-dashed border-olive/60 text-ink-mute italic",
          className,
        )}
        title="Placeholder — waiting for real content"
      >
        <span aria-hidden className="eyebrow not-italic text-olive">
          Draft
        </span>
        {stripTodo(value) || "To be added"}
      </span>
    );
  }
  return <span className={className}>{value}</span>;
}
