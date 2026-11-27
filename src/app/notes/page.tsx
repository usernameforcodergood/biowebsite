import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { formatDate, sortedNotes } from "@/content/notes";

export const metadata: Metadata = {
  title: "Field Notes",
  description: "Field Notes by Nikolaos Chantziaras: technology discoveries, programming insights, travel and lessons learned.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Field Notes"
        title={["Things worth", "writing down."]}
        lede="Technology discoveries, programming insights, trail notes and lessons learned — written when something is worth keeping."
      />

      <section aria-label="All notes" className="container-page">
        <ol className="border-t border-line">
          {sortedNotes.map((note, i) => (
            <li key={note.slug} className="border-b border-line">
              <Reveal delay={i * 0.05}>
                <Link
                  href={`/notes/${note.slug}`}
                  transitionTypes={["nav-forward"]}
                  className="group grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-6 md:py-12"
                >
                  <p className="eyebrow text-ink-mute md:col-span-2">
                    <time dateTime={note.date}>{formatDate(note.date)}</time>
                  </p>
                  <div className="md:col-span-7">
                    <h2 className="display text-[clamp(2rem,4vw,3.25rem)] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                      {note.title}
                    </h2>
                    <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft">{note.excerpt}</p>
                  </div>
                  <p className="eyebrow flex items-center justify-between gap-4 text-ink-mute md:col-span-3 md:justify-end">
                    <span>
                      {note.category} · {note.readingMinutes} min
                    </span>
                    <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                  </p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="eyebrow mt-10 text-ink-mute">More notes on the way.</p>
      </section>
    </PageShell>
  );
}
