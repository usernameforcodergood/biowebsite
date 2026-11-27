import type { Metadata } from "next";
import Image from "next/image";
import { Parallax } from "@/components/animations/parallax";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { ExpeditionArchive } from "@/components/photography/expedition-archive";
import { Copy } from "@/components/ui/copy";
import { PageShell } from "@/components/ui/page-shell";
import { SectionLabel } from "@/components/ui/section-label";
import { beyondChapters } from "@/content/expeditions";
import { photos } from "@/content/photos";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Beyond technology",
  description:
    "Scouting since 2012, Scout of the Nation, camps, volunteering and the trails in between — and the Expedition Archive of photographs.",
  alternates: { canonical: "/beyond" },
};

/** The documentary register: the whole page lives in the night palette. */
export default function BeyondPage() {
  return (
    <PageShell className="-mb-px bg-night text-bone">
      {/* Full-bleed opener */}
      <header className="relative isolate -mt-16 flex min-h-[100svh] items-end overflow-hidden md:-mt-20">
        <div className="absolute inset-0 -z-10">
          <Parallax amount={20} className="h-full">
          <Image
            src={photos.olympusStefani.src}
            alt={photos.olympusStefani.alt}
            fill
            preload
            sizes="100vw"
            quality={75}
            className="object-cover"
          />
          </Parallax>
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/40 to-night/10" />
        <div className="container-page pt-40 pb-14 md:pb-20">
          <Reveal y={12}>
            <p className="eyebrow mb-8 text-bone/80">(03) — The Explorer</p>
          </Reveal>
          <h1 className="display max-w-[14ch] text-[clamp(3rem,9vw,8.5rem)]">
            <SplitWords lines={["Beyond", "technology."]} lineClassName="[&:nth-child(2)]:italic" />
          </h1>
          <Reveal delay={0.4} y={14}>
            <p className="mt-8 max-w-lg text-[1.05rem] leading-relaxed text-bone/80">
              Scouting since 2012, camps and volunteering, a team sport, and the trails in between. The other half of the
              archive — the part that happens away from a screen.
            </p>
          </Reveal>
        </div>
      </header>

      {/* Chapters — alternating image and text */}
      <div className="container-page flex flex-col gap-24 pt-24 md:gap-40 md:pt-40">
        {beyondChapters.map((c, i) => (
          <section key={c.title} aria-labelledby={`chapter-${i}`} className="grid items-center gap-10 md:grid-cols-12 md:gap-6">
            <figure className={cn("md:col-span-6", i % 2 === 1 && "md:order-2 md:col-start-7")}>
              <Parallax amount={14} className="aspect-[4/5] rounded-[var(--radius-frame)] md:aspect-[5/6]">
                <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 46vw, 100vw" quality={75} className="object-cover" />
              </Parallax>
              <figcaption className="eyebrow mt-3 text-bone-mute">{c.image.credit}</figcaption>
            </figure>
            <Reveal className={cn("md:col-span-5", i % 2 === 1 ? "md:order-1" : "md:col-start-8")}>
              <p className="eyebrow text-bone-mute">
                Chapter {c.numeral} — {c.since}
              </p>
              <h2 id={`chapter-${i}`} className="display mt-5 text-[clamp(2.5rem,5vw,4.5rem)]">
                {c.title}
              </h2>
              <p className="mt-6 text-[1.05rem] leading-relaxed text-bone/80">
                <Copy value={c.body} className="border-bone/30 text-bone-mute" />
              </p>
            </Reveal>
          </section>
        ))}
      </div>

      {/* Expedition Archive */}
      <section aria-labelledby="archive-heading" className="container-page pt-32 md:pt-48">
        <SectionLabel number="—" className="text-bone-mute">
          Photographs
        </SectionLabel>
        <div className="mt-5 mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="archive-heading" className="display text-[clamp(2.5rem,5.5vw,5rem)]">
            Expedition <span className="italic text-bone/70">archive</span>
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-bone-mute">
            Personal photographs first — Mount Olympus, the snow, Rome — then photographs from the OurWay archive. Every image is credited.
          </p>
        </div>
        <ExpeditionArchive />
      </section>
    </PageShell>
  );
}
