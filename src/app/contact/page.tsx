import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { CopyEmail } from "@/components/ui/copy-email";
import { SocialIcon } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { site, socials } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Nikolaos Chantziaras — open to an IT internship or junior role in Thessaloniki.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const elsewhere = socials.filter((s) => s.icon !== "mail");

  return (
    <PageShell>
      <section className="container-page pt-14 md:pt-24">
        <Reveal y={12}>
          <p className="eyebrow mb-8 flex items-center gap-3 text-ink-mute md:mb-10">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-olive opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-olive" />
            </span>
            Open to an IT internship or junior role
          </p>
        </Reveal>
        <h1 className="display max-w-[16ch] text-[clamp(3rem,8vw,7.5rem)]">
          <SplitWords lines={["Let's talk.", "Or walk."]} lineClassName="[&:nth-child(2)]:italic [&:nth-child(2)]:text-ink-soft" />
        </h1>

        <Reveal delay={0.3} className="mt-16 border-t border-line pt-10 md:mt-24">
          <p className="eyebrow text-ink-mute">Email</p>
          <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <a
              href={`mailto:${site.email}`}
              className="group font-serif text-[clamp(1.6rem,4.6vw,4rem)] leading-none tracking-tight break-all decoration-1 underline-offset-[0.15em] hover:underline"
            >
              {site.email}
            </a>
            <CopyEmail email={site.email} />
          </div>
        </Reveal>

        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:mt-24 md:grid-cols-3 md:gap-6">
          <Reveal delay={0.05}>
            <p className="eyebrow text-ink-mute">Elsewhere</p>
            <ul className="mt-4 flex flex-col">
              {elsewhere.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between border-b border-line py-3 font-serif text-xl"
                  >
                    <span className="flex items-center gap-3">
                      <SocialIcon icon={s.icon} className="size-4" />
                      {s.label}
                    </span>
                    <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-ink-mute">LinkedIn and Instagram coming soon.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-ink-mute">Based in</p>
            <p className="mt-4 font-serif text-2xl">{site.location}</p>
            <p className="mt-2 text-sm text-ink-soft">Studying at the University of Macedonia.</p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow text-ink-mute">Good reasons to write</p>
            <ul className="mt-4 flex flex-col gap-2 text-[0.95rem] text-ink-soft">
              <li>An internship or junior role in IT</li>
              <li>A website for a place or an idea</li>
              <li>A trail, a camp, or a question</li>
            </ul>
          </Reveal>
        </div>
      </section>
    </PageShell>
  );
}
