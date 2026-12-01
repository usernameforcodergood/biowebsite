import Image from "next/image";
import { Reveal } from "@/components/animations/reveal";
import { site } from "@/content/site";
import { workshopIntro as intro } from "@/content/workshop";
import { display, Label } from "./type";

/** Who is behind the workshop — one person, named, with a face. */
export function IntroSection() {
  return (
    <section id="intro" aria-labelledby="intro-title" className="container-page scroll-mt-20 pt-24 md:pt-36">
      <Label number="01">{intro.label}</Label>
      <div className="mt-8 grid gap-12 md:mt-10 md:grid-cols-12 md:gap-6">
        <Reveal className="md:col-span-7">
          <h2 id="intro-title" className={`${display} text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.04]`}>
            {intro.statement[0]} <span className="text-bone-mute">{intro.statement[1]}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-5 md:col-span-4 md:col-start-9">
          <div className="flex items-center gap-4">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-forest">
              <Image src={site.portrait.src} alt={site.portrait.alt} fill sizes="56px" className="object-cover" />
            </span>
            <span>
              <span className="block font-serif text-xl leading-tight">{site.name}</span>
              <span className="eyebrow mt-1 block text-bone-mute">{site.location}</span>
            </span>
          </div>
          {intro.body.map((p) => (
            <p key={p.slice(0, 24)} className="text-[0.975rem] leading-relaxed text-bone/75">
              {p}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
