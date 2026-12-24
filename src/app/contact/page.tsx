import type { Metadata } from "next";
import { InquiryForm } from "@/components/inquiry/inquiry-form";
import { PageShell } from "@/components/ui/page-shell";
import { site } from "@/content/site";
import { supabaseEnv } from "@/lib/server/env";

export const metadata: Metadata = {
  title: "Send project details",
  description: `Describe a project to ${site.name}: what you need, what it should solve, and any files that help.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PageShell>
      <div className="container-page grid gap-x-10 gap-y-14 pt-36 pb-28 md:pt-52 md:pb-40 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <h1 id="request-title" className="title-xl">
              Tell me about your project
            </h1>
            <p className="lede mt-5 max-w-[36ch]">
              Describe what you want to achieve. You don&rsquo;t need to know how it should be built.
            </p>
            <p className="mt-8 max-w-[40ch] text-bone-soft">
              I read every request myself and answer by email. If a form is too much, write to me directly:
            </p>
            <p className="mt-2">
              <a href={`mailto:${site.email}`} className="link break-all">
                {site.email}
              </a>
            </p>
          </div>
        </header>
        <div className="lg:col-span-8">
          <InquiryForm fileRoute={supabaseEnv() ? "storage" : "email"} />
        </div>
      </div>
    </PageShell>
  );
}
