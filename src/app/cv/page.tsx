import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/ui/page-shell";
import { PrintButton } from "@/components/ui/print-button";
import { engineering } from "@/content/engineering";
import { distinctions, education, experience, languages, otherSkills, training } from "@/content/profile";
import { projects } from "@/content/projects";
import { site, socials } from "@/content/site";

export const metadata: Metadata = {
  title: "CV",
  description: `CV of ${site.name}: Applied Informatics student and software developer in Thessaloniki.`,
  alternates: { canonical: "/cv" },
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="cv-block grid gap-x-10 gap-y-5 border-t border-line py-10 lg:grid-cols-12">
      <h2 className="title-md lg:col-span-3">{title}</h2>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

function Entry({ title, place, period, detail }: { title: string; place?: string; period?: string; detail?: string }) {
  return (
    <li className="cv-entry grid gap-x-8 sm:grid-cols-[1fr_auto]">
      <h3 className="font-medium">{title}</h3>
      {period && <p className="cv-quiet text-[0.9688rem] text-bone-mute tabular-nums">{period}</p>}
      {place && <p className="cv-quiet text-[0.9688rem] text-bone-mute sm:col-span-2">{place}</p>}
      {detail && <p className="mt-1 max-w-[64ch] text-bone-soft sm:col-span-2">{detail}</p>}
    </li>
  );
}

/** The formal version of the site: one page of facts that also prints cleanly. */
export default function CvPage() {
  return (
    <PageShell>
      <div className="cv container-page pt-32 pb-24 md:pt-44 md:pb-36">
        <header className="pb-12">
          <h1 className="title-xl">{site.name}</h1>
          <p className="lede mt-3">Software developer, Applied Informatics student</p>
          <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2">
            <li className="text-bone-soft">{site.location}</li>
            <li>
              <a href={`mailto:${site.email}`} className="link">
                {site.email}
              </a>
            </li>
            {socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="link">
                  {s.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[60ch] text-bone-soft">{site.availability}.</p>
          <div className="mt-8 print:hidden">
            <PrintButton />
          </div>
        </header>

        <Block title="Projects">
          <ul className="flex flex-col gap-6">
            {projects.map((p) => (
              <li key={p.slug} className="cv-entry grid gap-x-8 sm:grid-cols-[1fr_auto]">
                <h3 className="font-medium">
                  {p.caseStudy ? (
                    <Link href={`/projects/${p.slug}`} className="link">
                      {p.title}
                    </Link>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="cv-quiet text-[0.9688rem] text-bone-mute">
                  {p.status}, {p.year}
                </p>
                <p className="mt-1 max-w-[64ch] text-bone-soft sm:col-span-2">{p.purpose}</p>
                <p className="cv-quiet text-[0.9688rem] text-bone-mute sm:col-span-2">{p.stack.join(", ")}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Technical skills">
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {engineering.map((area) => (
              <div key={area.part} className="cv-entry">
                <dt className="font-medium">{area.title}</dt>
                <dd className="text-bone-soft">{area.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title="Education">
          <ul className="flex flex-col gap-6">
            {education.map((e) => (
              <Entry key={e.title} title={e.title} place={e.place} period={e.period} detail={e.detail} />
            ))}
          </ul>
        </Block>

        <Block title="Experience">
          <ul className="flex flex-col gap-6">
            {experience.flatMap((group) =>
              group.entries.map((e) => (
                <Entry key={e.role} title={e.role} place={e.organisation} period={e.period} detail={e.detail} />
              )),
            )}
          </ul>
        </Block>

        <Block title="Training">
          <ul className="flex flex-col gap-4">
            {training.map((t) => (
              <Entry key={t.title} title={t.title} detail={t.detail} />
            ))}
          </ul>
        </Block>

        <Block title="Languages">
          <ul>
            {languages.map((l) => (
              <li key={l.name}>
                <span className="font-medium">{l.name}</span> <span className="text-bone-soft">{l.level}</span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Other skills">
          <p className="text-bone-soft">{otherSkills.join(", ")}</p>
        </Block>

        <Block title="Distinctions and activities">
          <ul className="flex flex-col gap-5">
            {distinctions.map((d) => (
              <Entry key={d.title} title={d.title} detail={d.detail} />
            ))}
          </ul>
        </Block>
      </div>
    </PageShell>
  );
}
