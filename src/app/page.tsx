import type { Metadata } from "next";
import { PageShell } from "@/components/ui/page-shell";
import { AboutStrip } from "@/components/workshop/about-strip";
import { ExperimentsSection } from "@/components/workshop/experiments-section";
import { ProcessSection } from "@/components/workshop/process-section";
import { RequestSection } from "@/components/workshop/request-section";
import { SelectedWork } from "@/components/workshop/selected-work";
import { ServicesSection } from "@/components/workshop/services-section";
import { StackSection } from "@/components/workshop/stack-section";
import { WorkshopHero } from "@/components/workshop/workshop-hero";
import { site } from "@/content/site";
import { serviceCategories } from "@/content/workshop";

const description = site.description;

export const metadata: Metadata = {
  title: { absolute: site.title },
  description,
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: site.title,
  url: site.url,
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
 * The homepage is the developer side: work first, then services, the toolbox,
 * experiments and process. The bio is one short section before the request
 * form, linking out to the CV, About and Beyond.
 */
export default function HomePage() {
  return (
    <PageShell className="-mb-px bg-night text-bone">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <WorkshopHero />
      <SelectedWork />
      <ServicesSection />
      <StackSection />
      <ExperimentsSection />
      <ProcessSection />
      <AboutStrip />
      <RequestSection />
    </PageShell>
  );
}
