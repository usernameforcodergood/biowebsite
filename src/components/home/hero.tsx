import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";

/**
 * The first screen, set like a film title: the machine in the middle, the
 * name along the bottom. The section has no background, because the live
 * object is drawn behind it (see MechanismStage). It is a little taller than
 * the screen, which gives the object room to open before the work arrives.
 */
export function Hero() {
  return (
    <section aria-label="Introduction" className="relative z-10 h-[118svh] lg:h-[135svh]">
      <div data-stage="hero" className="stage-hero">
        <Image
          src="/images/mechanism/hero.webp"
          alt="A geared machine of bronze and dark steel under an engraved dial, with a small crank at its edge"
          width={2000}
          height={2000}
          sizes="(min-width: 64rem) 84vh, 96vw"
          preload
          className="mechanism-still size-full"
        />
      </div>

      <div className="hero-text absolute inset-x-0 top-0 h-svh">
        <div className="container-page flex h-full flex-col justify-end pb-8 lg:pb-10">
          <h1 className="hero-name lg:order-last">
            <span className="block lg:inline">{site.firstName}</span>{" "}
            <span className="block lg:inline">{site.lastName}</span>
          </h1>
          <div className="mt-5 flex flex-col gap-6 lg:mt-0 lg:mb-7 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[19rem] text-[1.0625rem] leading-snug text-bone-soft">
              <span className="text-bone">Software developer.</span> Applied Informatics student at the University of
              Macedonia, Thessaloniki.
            </p>
            <div className="lg:max-w-[22rem]">
              <p className="hidden text-[1.0625rem] leading-snug text-bone-soft xs:block">
                I build websites and software from the interface down to the database, and I can show you how each part
                works.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 xs:mt-5">
                <ButtonLink href="#work">Explore projects</ButtonLink>
                <ButtonLink href="#contact" quiet>
                  Get in touch
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
