import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { CinematicFrame } from "@/components/hero/cinematic-frame";
import { ArchiveStrip } from "@/components/photography/archive-strip";
import { Copy } from "@/components/ui/copy";
import { SocialIcon } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { SectionLabel } from "@/components/ui/section-label";
import {
  about,
  certifications,
  education,
  experience,
  languages,
  leadership,
  skills,
  timeline,
} from "@/content/biography";
import { site, socials } from "@/content/site";
import type { Dimension } from "@/types/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Nikolaos Chantziaras: Applied Informatics student at the University of Macedonia, builder of websites and a Java board game, scout since 2012 and Scout of the Nation.",
  alternates: { canonical: "/about" },
};

const DIMENSION_LABEL: Record<Dimension, string> = {
  thinker: "Thinker",
  builder: "Builder",
  explorer: "Explorer",
};

function Block({ number, label, title, children }: { number: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section className="container-page pt-24 md:pt-36">
      <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <SectionLabel number={number}>{label}</SectionLabel>
          <h2 className="display mt-5 text-[clamp(2.25rem,4.5vw,3.75rem)]">{title}</h2>
        </div>
        <div className="md:col-span-8">{children}</div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  // Group the timeline by year for the log layout.
  const years = [...new Set(timeline.map((t) => t.year))];

  return (
    <PageShell>
      {/* Opening: Toba's About — text left, portrait right */}
      <header className="container-page pt-14 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-7">
            <Reveal y={12}>
              <p className="eyebrow mb-8 flex items-center gap-3 text-ink-mute md:mb-10">
                <span className="inline-block size-1.5 rounded-full bg-olive" aria-hidden />
                About — {site.location}
              </p>
            </Reveal>
            <h1 className="display text-[clamp(2.4rem,5vw,4.5rem)]">
              <SplitWords lines={[about.title]} />
            </h1>
            <Reveal delay={0.3} className="mt-10 flex max-w-xl flex-col gap-5 text-[1.05rem] leading-relaxed text-ink-soft">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <ul className="mt-3 flex items-center gap-2" aria-label="Elsewhere">
                {socials.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target={s.icon === "mail" ? undefined : "_blank"}
                      rel="noreferrer"
                      aria-label={s.label}
                      className="grid size-10 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
                    >
                      <SocialIcon icon={s.icon} className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="md:col-span-4 md:col-start-9">
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] bg-paper-deep">
                <Image
                  src={site.portrait.src}
                  alt={site.portrait.alt}
                  fill
                  preload
                  sizes="(min-width: 768px) 30vw, 100vw"
                  quality={90}
                  className="object-cover object-[50%_30%]"
                />
              </div>
              <figcaption className="eyebrow mt-3 flex justify-between text-ink-mute">
                <span>{site.name}</span>
                <span>University of Macedonia</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </header>

      {/* (01) Timeline — expedition log */}
      <Block number="01" label="Personal timeline" title="The log so far">
        <ol className="border-t border-line">
          {years.map((year) => (
            <li key={year} className="grid gap-4 border-b border-line py-8 md:grid-cols-[8rem_1fr] md:gap-6 md:py-10">
              <p className="display text-[clamp(2.25rem,4vw,3.25rem)] text-ink-mute md:sticky md:top-28 md:self-start">{year}</p>
              <ul className="flex flex-col gap-7">
                {timeline
                  .filter((t) => t.year === year)
                  .map((t) => (
                    <li key={t.title}>
                      <Reveal y={14}>
                        <p className="eyebrow flex items-center gap-2 text-ink-mute">
                          {DIMENSION_LABEL[t.dimension]}
                          {t.present && (
                            <span className="rounded-full bg-olive-tint px-2 py-0.5 text-forest">Ongoing</span>
                          )}
                        </p>
                        <h3 className="mt-2 font-serif text-[clamp(1.4rem,2.2vw,1.85rem)] leading-tight">{t.title}</h3>
                        {t.place && <p className="mt-1 text-[0.95rem] text-ink-soft">{t.place}</p>}
                        {t.detail && <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-mute">{t.detail}</p>}
                      </Reveal>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      </Block>

      {/* (02) Work history — Toba's list */}
      <Block number="02" label="Experience" title="Work history">
        <ul className="border-t border-line">
          {experience.map((e) => (
            <li key={e.role + e.organisation} className="group grid gap-2 border-b border-line py-6 md:grid-cols-[1fr_1fr_8rem] md:gap-6">
              <p className="font-serif text-[1.35rem] leading-tight">{e.role}</p>
              <div>
                <p className="text-[0.95rem] text-ink">{e.organisation}</p>
                <p className="mt-1 text-sm text-ink-mute">{e.detail}</p>
              </div>
              <p className="eyebrow text-ink-mute md:text-right">{e.period}</p>
            </li>
          ))}
        </ul>
      </Block>

      {/* (03) Education & languages */}
      <Block number="03" label="Education" title="Studies & languages">
        <ul className="border-t border-line">
          {education.map((e) => (
            <li key={e.title} className="grid gap-2 border-b border-line py-6 md:grid-cols-[1fr_8rem] md:gap-6">
              <div>
                <p className="font-serif text-[1.35rem] leading-tight">{e.title}</p>
                <p className="mt-1 text-sm text-ink-mute">{e.place}</p>
              </div>
              <p className="eyebrow text-ink-mute md:text-right">{e.period}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-10 grid gap-6 sm:grid-cols-2">
          {languages.map((l) => (
            <div key={l.name}>
              <dt className="eyebrow text-ink-mute">{l.name}</dt>
              <dd className="mt-1.5 text-[0.95rem]">{l.level}</dd>
            </div>
          ))}
        </dl>
      </Block>

      {/* (04) Skills */}
      <Block number="04" label="Toolkit" title="Skills">
        <dl className="grid gap-x-6 gap-y-8 border-t border-line pt-8 sm:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="eyebrow text-ink-mute">{s.group}</dt>
              <dd className="mt-2 text-[0.95rem] leading-relaxed">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Block>

      {/* (05) Leadership, volunteering & certifications */}
      <Block number="05" label="Beyond the classroom" title="Leadership & activities">
        <ul className="border-t border-line">
          {leadership.map((l) => (
            <li key={l.title} className="border-b border-line py-6">
              <p className="font-serif text-[1.35rem] leading-tight">{l.title}</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{l.detail}</p>
            </li>
          ))}
        </ul>
        <p className="eyebrow mt-12 text-ink-mute">Certifications & training</p>
        <ul className="mt-4 grid gap-6 sm:grid-cols-3">
          {certifications.map((c) => (
            <li key={c.title}>
              <p className="font-serif text-lg leading-tight">{c.title}</p>
              <p className="mt-1 text-sm text-ink-mute">{c.issuer}</p>
            </li>
          ))}
        </ul>
      </Block>

      {/* (06) Philosophy & ambitions — waiting for Nikolaos's own words */}
      <Block number="06" label="In my own words" title="Philosophy & ambitions">
        <div className="flex flex-col gap-8 border-t border-line pt-8 text-[clamp(1.15rem,1.8vw,1.45rem)] leading-relaxed">
          <p>
            <Copy value={about.philosophy} />
          </p>
          <p>
            <Copy value={about.ambitions} />
          </p>
        </div>
      </Block>

      <div className="pt-24 md:pt-36">
        <CinematicFrame />
      </div>

      <ArchiveStrip />
    </PageShell>
  );
}
