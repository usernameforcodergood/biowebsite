import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Reveal } from "@/components/animations/reveal";
import { SplitWords } from "@/components/animations/split-words";
import { PageShell } from "@/components/ui/page-shell";
import { formatDate, getNote, notes } from "@/content/notes";
import { site } from "@/content/site";

export function generateStaticParams() {
  return notes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.excerpt,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: { type: "article", title: note.title, description: note.excerpt, publishedTime: note.date },
  };
}

/** `params` is read inside Suspense so navigations stay instant; all slugs are prerendered. */
export default function NotePage({ params }: PageProps<"/notes/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <NoteContent params={params} />
    </Suspense>
  );
}

async function NoteContent({ params }: { params: PageProps<"/notes/[slug]">["params"] }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: note.title,
    description: note.excerpt,
    datePublished: note.date,
    author: { "@type": "Person", name: site.name, url: site.url },
    url: `${site.url}/notes/${note.slug}`,
  };

  return (
    <PageShell>
      <article className="container-page pt-12 md:pt-20">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Link
          href="/notes"
          transitionTypes={["nav-back"]}
          className="group eyebrow inline-flex items-center gap-2 text-ink-mute hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform duration-500 group-hover:-translate-x-1" aria-hidden />
          All notes
        </Link>

        <header className="mx-auto mt-12 max-w-3xl text-center md:mt-16">
          <p className="eyebrow text-ink-mute">
            {note.category} · <time dateTime={note.date}>{formatDate(note.date)}</time> · {note.readingMinutes} min read
          </p>
          <h1 className="display mt-6 text-[clamp(2.75rem,7vw,6rem)]">
            <SplitWords lines={[note.title]} />
          </h1>
          <Reveal delay={0.3} y={12}>
            <p className="mx-auto mt-6 max-w-xl font-serif text-[clamp(1.25rem,2vw,1.6rem)] leading-snug text-ink-soft italic">
              {note.excerpt}
            </p>
          </Reveal>
        </header>

        <Reveal delay={0.4} className="mx-auto mt-14 max-w-[38rem] border-t border-line pt-12 md:mt-20">
          <div className="flex flex-col gap-6 text-[1.075rem] leading-[1.75] text-ink">
            {note.body.map((block, i) => {
              switch (block.type) {
                case "p":
                  return <p key={i}>{block.text}</p>;
                case "h2":
                  return (
                    <h2 key={i} className="display mt-6 text-[clamp(1.75rem,3vw,2.25rem)]">
                      {block.text}
                    </h2>
                  );
                case "quote":
                  return (
                    <blockquote key={i} className="my-6 border-l border-olive pl-6 font-serif text-[clamp(1.6rem,3vw,2.25rem)] leading-tight italic">
                      {block.text}
                    </blockquote>
                  );
                case "list":
                  return (
                    <ul key={i} className="flex flex-col gap-3">
                      {block.items.map((item) => (
                        <li key={item} className="grid grid-cols-[1.25rem_1fr]">
                          <span aria-hidden className="text-olive">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
              }
            })}
          </div>
          <p className="eyebrow mt-14 text-ink-mute">— {site.name}</p>
        </Reveal>
      </article>
    </PageShell>
  );
}
