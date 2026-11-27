import { ViewTransition } from "react";
import { CinematicFrame } from "@/components/hero/cinematic-frame";
import { Hero } from "@/components/hero/hero";
import { ArchiveStrip } from "@/components/photography/archive-strip";
import { BeyondSection } from "@/components/sections/beyond-section";
import { CurrentlySection } from "@/components/sections/currently-section";
import { DimensionsSection } from "@/components/sections/dimensions-section";
import { IntroSection } from "@/components/sections/intro-section";
import { WorkSection } from "@/components/sections/work-section";

export default function HomePage() {
  return (
    <ViewTransition enter={{ default: "page" }} exit={{ default: "page" }} default="none">
      <div className="pb-24 md:pb-36">
        <Hero />
        <CinematicFrame />
        <WorkSection />
        <IntroSection />
        <DimensionsSection />
        <BeyondSection />
        <CurrentlySection />
        <ArchiveStrip />
      </div>
    </ViewTransition>
  );
}
