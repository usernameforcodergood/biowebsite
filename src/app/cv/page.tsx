import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { CvDownload, CvIndex } from "@/components/cv/cv-index";
import { CopyEmail } from "@/components/ui/copy-email";
import { SocialIcon } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { about, certifications, education, experience, languages, leadership, skills } from "@/content/biography";
import { currently, intro } from "@/content/home";
import { cvPdf, site, socials } from "@/content/site";

export const metadata: Metadata = {
  title: "CV",
  description:
    "Curriculum vitae of Nikolaos Chantziaras: BSc Applied Informatics student at the University of Macedonia, Thessaloniki — education, experience, skills, certifications and languages.",
  alternates: { canonical: "/cv" },
};

const SECTIONS = [
  { id: "about", label: "Profile" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Technical skills" },
  { id: "other-skills", label: "Other skills" },
  { id: "certifications", label: "Certifications" },
  { id: "languages", label: "Languages" },
  { id: "activities", label: "Volunteering & activities" },
  { id: "contact", label: "Contact" },
];

const TECH_GROUPS = ["Programming", "Web", "Tools", "AI tools"];
const OTHER_GROUPS = ["Soft skills", "Hardware"];

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const n = SECTIONS.findIndex((s) => s.id === id) + 1;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-line pt-8 pb-14 md:pb-20 print:break-inside-avoid print:pb-6">
      <Reveal y={16}>
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-xs text-ink-mute">{String(n).padStart(2, "0")}</span>
          <h2 id={`${id}-title`} className="display text-[clamp(2rem,3.6vw,3rem)] print:text-2xl">
            {title}
          </h2>
        </div>
        <div className="mt-8 md:pl-10 print:mt-3 print:pl-0">{children}</div>
      </Reveal>
    </section>
  );
}

function Entry({ period, title, place, detail }: { period: string; title: string; place?: string; detail?: string }) {
  return (
    <li className="grid gap-1 border-b border-line py-5 first:pt-0 last:border-0 sm:grid-cols-[9rem_1fr] sm:gap-6 print:py-2">
      <span className="font-mono text-xs text-ink-mute sm:pt-1.5">{period}</span>
      <div>
        <p className="font-serif text-[1.5rem] leading-tight print:text-base">{title}</p>
        {place && <p className="mt-1 text-[0.95rem] text-ink-soft">{place}</p>}
        {detail && <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">{detail}</p>}
      </div>
    </li>
  );
}

function SkillGroups({ groups }: { groups: string[] }) {
  return (
    <dl className="grid gap-6 sm:grid-cols-2">
      {groups
        .map((g) => skills.find((s) => s.group === g))
        .filter((g) => g !== undefined)
        .map((g) => (
          <div key={g.group}>
            <dt className="eyebrow text-ink-mute">{g.group}</dt>
            <dd className="mt-3 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <span key={item} className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm text-ink print:border-0 print:p-0 print:after:content-[',']">
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ))}
    </dl>
  );
}

const button =
  "inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition-colors";

/**
 * CV mode — who I am professionally. The original paper palette, editorial
 * and typography-led; prints cleanly to a PDF.
 */
export default function CvPage() {
  const linkedin = socials.find((s) => s.icon === "linkedin");
  const github = socials.find((s) => s.icon === "github");

  return (
    <PageShell>
      <header className="container-page pt-14 pb-12 md:pt-24 md:pb-20 print:pt-0 print:pb-6">
        <Reveal y={12}>
          <p className="eyebrow mb-8 flex items-center gap-3 text-ink-mute md:mb-10 print:mb-3">
            <span className="inline-block size-1.5 rounded-full bg-olive" aria-hidden />
            Curriculum vitae · Updated {currently.updated}
          </p>
        </Reveal>

        <div className="grid gap-12 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-8">
            <h1 className="display text-[clamp(2.8rem,7vw,6.5rem)] print:text-5xl">
              <SplitWords
                lines={[site.name, "Applied Informatics student."]}
                lineClassName="[&:nth-child(2)]:italic [&:nth-child(2)]:text-ink-soft"
              />
            </h1>
            <Reveal delay={0.3} y={16}>
              <p className="mt-8 max-w-2xl text-[1.1rem] leading-relaxed text-ink-soft md:mt-10 print:mt-3 print:text-sm">
                {about.paragraphs[0]}
              </p>
              <div className="mt-8 flex flex-wrap gap-2" data-print="hide">
                <CvDownload pdf={cvPdf} className={`${button} bg-ink text-paper hover:bg-forest`} />
                <a href={`mailto:${site.email}`} className={`${button} border border-line text-ink-soft hover:border-ink hover:text-ink`}>
                  Email me
                </a>
                {linkedin && (
                  <a href={linkedin.href} target="_blank" rel="noreferrer" className={`${button} border border-line text-ink-soft hover:border-ink hover:text-ink`}>
                    <SocialIcon icon="linkedin" className="size-3.5" /> LinkedIn
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="min-w-0 md:col-span-4">
            <div className="relative aspect-square w-32 overflow-hidden rounded-[var(--radius-frame)] bg-paper-deep md:w-full md:max-w-[15rem] md:justify-self-end print:w-24">
              <Image src={site.portrait.src} alt={site.portrait.alt} fill sizes="(min-width: 768px) 240px, 128px" className="object-cover" preload />
            </div>
            <dl className="mt-6 grid gap-4 text-sm print:mt-3 print:gap-1">
              {[...intro.facts, { label: "Email", value: site.email }].map((f) => (
                <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line pb-3 print:border-0 print:pb-0">
                  <dt className="eyebrow pt-0.5 text-ink-mute">{f.label}</dt>
                  <dd className="min-w-0 break-words text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </header>

      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-6">
        <aside className="hidden lg:col-span-3 lg:block print:hidden">
          <CvIndex sections={SECTIONS} />
        </aside>

        <div className="lg:col-span-9">
          <Block id="about" title="Profile">
            <div className="flex max-w-2xl flex-col gap-5 text-[1.05rem] leading-relaxed text-ink-soft">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
          </Block>

          <Block id="education" title="Education">
            <ul>
              {education.map((e) => (
                <Entry key={e.title} period={e.period} title={e.title} place={e.place} />
              ))}
            </ul>
          </Block>

          <Block id="experience" title="Professional experience">
            <ul>
              {experience.map((e) => (
                <Entry key={`${e.role}-${e.organisation}`} period={e.period} title={e.role} place={e.organisation} detail={e.detail} />
              ))}
            </ul>
          </Block>

          <Block id="skills" title="Technical skills">
            <SkillGroups groups={TECH_GROUPS} />
            <Link
              href="/developer"
              className="group mt-10 inline-flex items-center gap-2 font-serif text-lg text-ink-soft hover:text-ink"
              data-print="hide"
            >
              See what I build with them in Developer mode
              <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
            </Link>
          </Block>

          <Block id="other-skills" title="Other skills">
            <SkillGroups groups={OTHER_GROUPS} />
          </Block>

          <Block id="certifications" title="Certifications">
            <ul>
              {certifications.map((c) => (
                <li key={c.title} className="border-b border-line py-4 first:pt-0 last:border-0">
                  <p className="font-serif text-[1.35rem] leading-tight">{c.title}</p>
                  <p className="mt-1 text-[0.95rem] text-ink-soft">{c.issuer}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="languages" title="Languages">
            <ul className="grid gap-6 sm:grid-cols-2">
              {languages.map((l) => (
                <li key={l.name}>
                  <p className="font-serif text-[1.75rem] leading-tight">{l.name}</p>
                  <p className="mt-1 text-[0.95rem] text-ink-soft">{l.level}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="activities" title="Volunteering & activities">
            <ul>
              {leadership.map((l) => (
                <li key={l.title} className="border-b border-line py-5 first:pt-0 last:border-0">
                  <p className="font-serif text-[1.5rem] leading-tight">{l.title}</p>
                  <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">{l.detail}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/beyond"
              className="group mt-8 inline-flex items-center gap-2 font-serif text-lg text-ink-soft hover:text-ink"
              data-print="hide"
            >
              More in Beyond technology
              <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
            </Link>
          </Block>

          <Block id="contact" title="Contact">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <a
                  href={`mailto:${site.email}`}
                  className="font-serif text-[clamp(1.4rem,3.2vw,2.6rem)] leading-none tracking-tight break-all decoration-1 underline-offset-[0.15em] hover:underline"
                >
                  {site.email}
                </a>
                <div data-print="hide">
                  <CopyEmail email={site.email} />
                </div>
              </div>
              <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[0.95rem]">
                {[linkedin, github].filter((s) => s !== undefined).map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 text-ink-soft hover:text-ink">
                      <SocialIcon icon={s.icon} className="size-4" />
                      {s.label}
                      <ArrowUpRight className="size-3.5 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                    </a>
                  </li>
                ))}
                <li className="text-ink-soft">{site.location}</li>
              </ul>
              <p className="eyebrow text-ink-mute">Currently looking for an IT internship or junior role.</p>
            </div>
          </Block>
        </div>
      </div>
    </PageShell>
  );
}
