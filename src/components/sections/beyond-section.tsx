import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Parallax } from "@/components/animations/parallax";
import { Reveal } from "@/components/animations/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { beyond } from "@/content/home";
import { isTodo } from "@/lib/utils";
import type { Photo } from "@/types/content";

function Caption({ photo }: { photo: Photo }) {
  return (
    <figcaption className="eyebrow mt-3 flex justify-between gap-4 text-bone-mute">
      <span>{isTodo(photo.location) ? "" : photo.location}</span>
      <span className="shrink-0">{photo.credit}</span>
    </figcaption>
  );
}

/**
 * The one dark chapter on the home page — the documentary register. Three
 * photographs drift at different speeds while the text holds still.
 */
export function BeyondSection() {
  const [tall, wide, side] = beyond.images;

  return (
    <section aria-labelledby="beyond-title" className="mt-24 bg-night py-24 text-bone md:mt-36 md:py-36">
      <div className="container-page">
        <div className="grid gap-12 md:grid-cols-12 md:gap-6">
          <div className="md:sticky md:top-32 md:col-span-5 md:self-start">
            <SectionLabel number="03" className="text-bone-mute">
              {beyond.eyebrow}
            </SectionLabel>
            <Reveal>
              <h2 id="beyond-title" className="display mt-6 text-[clamp(2.5rem,5.5vw,5rem)]">
                The other half <span className="italic text-bone/70">of the archive.</span>
              </h2>
              <p className="mt-8 max-w-md text-[0.95rem] leading-relaxed text-bone/75">{beyond.body}</p>
              <Link
                href="/beyond"
                className="group mt-10 inline-flex items-center gap-3 rounded-full border border-bone/30 px-5 py-3 text-sm transition-colors hover:border-bone hover:bg-bone hover:text-night"
              >
                Enter the Expedition Archive
                <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-6 gap-4 md:col-span-7 md:gap-6">
            <figure className="col-span-6 sm:col-span-4">
              <Parallax amount={16} className="aspect-[4/5] rounded-[var(--radius-frame)]">
                <Image src={tall.src} alt={tall.alt} fill sizes="(min-width: 768px) 38vw, 100vw" quality={75} className="object-cover" />
              </Parallax>
              <Caption photo={tall} />
            </figure>
            <figure className="col-span-4 col-start-3 sm:col-span-2 sm:col-start-auto sm:mt-40">
              <Parallax amount={24} className="aspect-[3/4] rounded-xl">
                <Image src={side.src} alt={side.alt} fill sizes="(min-width: 768px) 18vw, 60vw" quality={60} className="object-cover" />
              </Parallax>
              <Caption photo={side} />
            </figure>
            <figure className="col-span-6 sm:col-span-5 sm:col-start-2">
              <Parallax amount={12} className="aspect-[4/3] rounded-[var(--radius-frame)]">
                <Image src={wide.src} alt={wide.alt} fill sizes="(min-width: 768px) 45vw, 100vw" quality={75} className="object-cover" />
              </Parallax>
              <Caption photo={wide} />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
