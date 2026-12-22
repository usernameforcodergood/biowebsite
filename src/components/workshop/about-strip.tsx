import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { site } from "@/content/site";
import { workshopIntro as intro } from "@/content/workshop";
import { display, Label } from "./type";

/** The only bio on the homepage: a face, two sentences, and where to read more. */
export function AboutStrip() {
  return (
    <section id="intro" aria-labelledby="intro-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <Label number="06">{intro.label}</Label>
      <Reveal className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:gap-6">
        <h2 id="intro-title" className={`${display} text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.06] md:col-span-6`}>
          {intro.statement[0]} <span className="text-bone-mute">{intro.statement[1]}</span>
        </h2>
        <div className="flex gap-5 md:col-span-5 md:col-start-8">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-forest">
            <Image src={site.portrait.src} alt={site.portrait.alt} fill sizes="56px" className="object-cover" />
          </span>
          <div>
            <p className="text-[0.975rem] leading-relaxed text-bone/75">{intro.body}</p>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {intro.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group eyebrow inline-flex items-center gap-2 text-bone hover:text-olive-tint">
                    {l.label}
                    <ArrowRight className="size-3 transition-transform duration-500 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
