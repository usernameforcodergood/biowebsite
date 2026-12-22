import Link from "next/link";
import { cn } from "@/lib/utils";

export const buttonClass =
  "inline-flex h-13 items-center justify-center gap-2.5 rounded-[3px] bg-bone px-5 sm:px-7 font-medium text-graphite transition-colors duration-200 hover:bg-verdigris disabled:cursor-wait disabled:opacity-70";

export const quietButtonClass =
  "inline-flex h-13 items-center justify-center gap-2.5 rounded-[3px] border border-line-strong px-5 sm:px-7 font-medium text-bone transition-colors duration-200 hover:border-verdigris hover:text-verdigris";

export function ButtonLink({
  href,
  quiet = false,
  className,
  children,
}: {
  href: string;
  quiet?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(quiet ? quietButtonClass : buttonClass, className)}>
      {children}
    </Link>
  );
}
