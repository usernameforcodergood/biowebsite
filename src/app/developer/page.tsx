import type { Metadata } from "next";
import { PageShell } from "@/components/ui/page-shell";
import { ExperimentsSection } from "@/components/workshop/experiments-section";
import { IntroSection } from "@/components/workshop/intro-section";
import { ProcessSection } from "@/components/workshop/process-section";
import { RequestSection } from "@/components/workshop/request-section";
import { SelectedWork } from "@/components/workshop/selected-work";
import { ServicesSection } from "@/components/workshop/services-section";
import { StackSection } from "@/components/workshop/stack-section";
import { WorkshopHero } from "@/components/workshop/workshop-hero";
import { site } from "@/content/site";
import { serviceCategories, workshopHero } from "@/content/workshop";

const description =
  "Developer mode: websites, AI assistants, automation and custom software, built by Nikolaos Chantziaras in Thessaloniki. See real projects and send a project request.";

export const metadata: Metadata = {
  title: "Developer — websites, AI & custom software",
  description,
  alternates: { canonical: "/developer" },
  openGraph: {
    title: `Have an idea? Let's build it. — ${site.name}`,
    description,
    url: "/developer",
    images: [{ url: workshopHero.image.src, width: workshopHero.image.width, height: workshopHero.image.height }],
  },
  twitter: { card: "summary_large_image", title: "Have an idea? Let's build it.", description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Developer",
  url: `${site.url}/developer`,
  description,
  about: {
    "@type": "Person",
    name: site.name,
    url: site.url,
    address: { "@type": "PostalAddress", addressLocality: "Thessaloniki", addressCountry: "GR" },
    makesOffer: serviceCategories.map((c) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: c.title.join(" "), description: c.summary },
    })),
  },
};

/**
 * Developer mode — what I can create. A night-palette, more experimental
 * register: real projects, services, the toolbox, experiments, and a
 * project request form.
 */
export default function DeveloperPage() {
  return (
    <PageShell className="-mb-px bg-night text-bone">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <WorkshopHero />
      <IntroSection />
      <SelectedWork />
      <ServicesSection />
      <StackSection />
      <ExperimentsSection />
      <ProcessSection />
      <RequestSection />
    </PageShell>
  );
}
