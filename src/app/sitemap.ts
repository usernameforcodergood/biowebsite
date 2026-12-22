import type { MetadataRoute } from "next";
import { caseStudies } from "@/content/projects";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    ...caseStudies.map((p) => ({ url: `${site.url}/projects/${p.slug}`, priority: 0.8 })),
    { url: `${site.url}/cv`, priority: 0.7 },
    { url: `${site.url}/contact`, priority: 0.5 },
  ];
}
