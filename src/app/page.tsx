import type { Metadata } from "next";
import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Engineering } from "@/components/home/engineering";
import { Experience } from "@/components/home/experience";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { SelectedWork } from "@/components/home/selected-work";
import { MechanismStage } from "@/components/mechanism/stage";
import { PageShell } from "@/components/ui/page-shell";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <PageShell>
      <Intro />
      <MechanismStage />
      <Hero />
      <SelectedWork />
      <Engineering />
      <Experience />
      <About />
      <Contact />
    </PageShell>
  );
}
