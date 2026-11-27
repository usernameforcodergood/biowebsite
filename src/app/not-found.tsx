import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col justify-center py-24">
      <p className="eyebrow text-ink-mute">Error 404 — off the map</p>
      <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.75rem,7vw,6rem)]">
        Uncharted <span className="italic text-ink-soft">territory.</span>
      </h1>
      <p className="mt-8 max-w-md text-ink-soft">
        This trail hasn&apos;t been marked yet. Some pages of the archive are still being written.
      </p>
      <Link href="/" className="group mt-10 inline-flex items-center gap-3 self-start border-b border-ink pb-1 text-sm">
        <ArrowLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1" aria-hidden />
        Back to the trailhead
      </Link>
    </section>
  );
}
