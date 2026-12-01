import { ViewTransition } from "react";
import { CinematicFrame } from "@/components/hero/cinematic-frame";
import { Hero } from "@/components/hero/hero";
import { ArchiveStrip } from "@/components/photography/archive-strip";
import { BeyondSection } from "@/components/sections/beyond-section";
import { CurrentlySection } from "@/components/sections/currently-section";
import { DimensionsSection } from "@/components/sections/dimensions-section";
import { IntroSection } from "@/components/sections/intro-section";
import { ModeDoors } from "@/components/sections/mode-doors";
import { WorkSection } from "@/components/sections/work-section";
import { pageTransition } from "@/components/ui/page-shell";

export default function HomePage() {
  return (
    <ViewTransition enter={pageTransition.enter} exit={pageTransition.exit} default="none">
      <div className="pb-24 md:pb-36">
        <Hero />
        <CinematicFrame />
        <ModeDoors />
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
