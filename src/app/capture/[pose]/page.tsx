import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaptureStage } from "@/components/mechanism/capture-stage";
import { POSES, type PoseName } from "@/components/mechanism/parts";

export const metadata: Metadata = { title: "Capture", robots: { index: false } };

export const instant = false;

export function generateStaticParams() {
  return Object.keys(POSES).map((pose) => ({ pose }));
}

/**
 * Development only: shows the mechanism alone on a transparent page, so
 * `npm run posters` can photograph it for the still images.
 */
export default async function CapturePage({ params }: PageProps<"/capture/[pose]">) {
  const { pose } = await params;
  if (process.env.NODE_ENV === "production" || !(pose in POSES)) notFound();
  return <CaptureStage pose={pose as PoseName} />;
}
