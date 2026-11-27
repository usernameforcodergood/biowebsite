import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "@/components/ui/section-label";
import { archiveStrip } from "@/content/home";
import { isTodo } from "@/lib/utils";

/**
 * Toba's "Playground": framed prints drifting sideways. Pauses on hover and
 * keyboard focus; reduced-motion visitors get a still, scrollable row.
 */
export function ArchiveStrip() {
  const prints = [...archiveStrip, ...archiveStrip];

  return (
    <section aria-labelledby="archive-title" className="pt-24 md:pt-36">
      <div className="container-page mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div>
          <SectionLabel number="05">Expedition archive</SectionLabel>
          <h2 id="archive-title" className="display mt-5 text-[clamp(2.25rem,4.5vw,3.75rem)]">
            Prints from the trail
          </h2>
        </div>
        <Link href="/beyond" className="group hidden items-center gap-2 font-serif text-lg text-ink-soft hover:text-ink sm:flex">
          Open the archive
          <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>

      <div
        className="group/strip relative overflow-hidden motion-reduce:overflow-x-auto"
        style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)" }}
      >
        <ul
          className="flex w-max animate-marquee gap-5 py-4 group-hover/strip:[animation-play-state:paused] group-focus-within/strip:[animation-play-state:paused] motion-reduce:animate-none md:gap-8"
          style={{ ["--marquee-duration" as string]: "80s" }}
        >
          {prints.map((photo, i) => {
            const duplicate = i >= archiveStrip.length;
            return (
              <li key={i} aria-hidden={duplicate || undefined} className="w-[15rem] shrink-0 md:w-[19rem]">
                <figure className="bg-white p-2.5 pb-3 shadow-[0_18px_40px_-24px_rgba(21,22,19,0.45)] ring-1 ring-black/5 transition-transform duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-2 hover:-rotate-1">
                  <div className="relative aspect-square overflow-hidden bg-paper-deep">
                    <Image
                      src={photo.src}
                      alt={duplicate ? "" : photo.alt}
                      fill
                      sizes="(min-width: 768px) 19rem, 15rem"
                      quality={60}
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="eyebrow mt-3 flex justify-between gap-3 text-ink-mute">
                    <span>N° {String((i % archiveStrip.length) + 1).padStart(2, "0")}</span>
                    <span className="truncate">{isTodo(photo.location) ? photo.credit : photo.location}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
