import Image from "next/image";
import { ExploreMechanismControl } from "@/components/mechanism/explore-mechanism-control";
import { MechanismSurface } from "@/components/mechanism/mechanism-surface";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";
// Imported rather than linked, so a new picture gets a new address and no cache shows the old one.
import still from "../../../public/images/gyroscope/hero.webp";

/**
 * The first screen, set like a film title: the gyroscope in the middle, the
 * name along the bottom. The section has no background, because the live
 * object is drawn behind it (see MechanismStage). It is a little taller than
 * the screen, which gives the object room to turn away before the work arrives.
 */
export function Hero() {
  return (
    <section aria-label="Introduction" className="relative z-10 h-[118svh] overflow-x-clip lg:h-[135svh]">
      <div data-stage="hero" className="stage-hero">
        <Image
          src={still}
          alt="A gyroscope of dark steel rings around a smoked glass sphere lit from inside, hanging from a cable above a low platform"
          sizes="(min-width: 64rem) 110vh, 134vw"
          preload
          className="mechanism-still"
        />
      </div>

      <MechanismSurface />

      <div className="hero-text pointer-events-none absolute inset-x-0 top-0 h-svh">
        <div className="container-page grid h-full content-end gap-x-8 pb-8 *:pointer-events-auto lg:grid-cols-[1fr_auto] lg:items-end lg:pb-10 xl:grid-cols-[1fr_auto_1fr]">
          <h1 className="hero-name lg:order-last lg:col-span-full lg:mt-6">
            <span className="block lg:inline">{site.firstName}</span>{" "}
            <span className="block lg:inline">{site.lastName}</span>
          </h1>
          <div className="mt-4 lg:mt-0">
            <p className="font-medium tracking-[-0.01em]">{site.role}</p>
            <p className="mt-1 leading-snug text-bone-soft lg:max-w-[17rem]">{site.motto}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-0 lg:justify-end xl:order-3">
            <ButtonLink href="#work">Explore projects</ButtonLink>
            <ButtonLink href="#contact" quiet>
              Get in touch
            </ButtonLink>
          </div>
          <ExploreMechanismControl className="order-first justify-self-center text-center max-lg:mb-3 lg:col-span-full xl:order-2 xl:col-span-1" />
        </div>
      </div>
    </section>
  );
}
