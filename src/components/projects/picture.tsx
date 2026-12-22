import Image from "next/image";
import { ViewTransition } from "react";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

/** A project's picture. It travels from the homepage to the case study and back. */
export function ProjectPicture({
  project,
  sizes,
  preload,
  className,
}: {
  project: Project;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (!project.picture) return null;
  const { src, alt, width, height } = project.picture;
  return (
    <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
      <div className={cn("overflow-hidden", className)}>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} preload={preload} className="project-image w-full" />
      </div>
    </ViewTransition>
  );
}
