import { ArrowDownRight } from "lucide-react";
import Image from "next/image";
import { workshopHero as hero } from "@/content/workshop";
import { Accent, display } from "./type";

/**
 * Full-bleed night opener: a summit cairn above the clouds — something built
 * stone by stone — with the promise set large over it.
 */
export function WorkshopHero() {
  return (
    <header className="relative isolate -mt-16 flex min-h-[100svh] flex-col overflow-hidden md:-mt-20">
      <Image
        src={hero.image.src}
        alt=""
        fill
        preload
        sizes="100vw"
        quality={75}
        className="-z-20 object-cover object-[62%_66%] brightness-[0.62] saturate-[0.7]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/85 via-night/30 to-night" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-night/75 via-night/25 to-transparent" />

      <div className="container-page flex flex-1 flex-col pt-28 pb-8 md:pt-36 md:pb-10">
        <dl className="grid gap-5 border-b border-bone/15 pb-6 animate-fade sm:grid-cols-3 sm:gap-8 md:pb-8">
          {hero.meta.map((m) => (
            <div key={m.label} className="max-w-[18rem]">
              <dt className="eyebrow text-bone/55">{m.label}</dt>
              <dd className="mt-2 text-[0.8125rem] leading-relaxed text-bone/80">{m.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-1 flex-col justify-center py-14 md:py-20">
          <p className="eyebrow mb-7 flex items-center gap-3 text-bone/80 animate-fade [animation-delay:120ms]">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-olive-tint opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-olive-tint" />
            </span>
            {hero.status}
          </p>

          <h1 className={`${display} text-[clamp(3.1rem,9.5vw,9rem)] text-bone`}>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="block animate-rise [animation-delay:150ms]">{hero.title.line1}</span>
            </span>
            <span className="-mt-[0.08em] block overflow-hidden pb-[0.12em]">
              <span className="block animate-rise [animation-delay:280ms]">
                {hero.title.before} <Accent className="text-bone/90">{hero.title.accent}</Accent> {hero.title.after}
              </span>
            </span>
          </h1>

          <div className="mt-10 flex flex-col gap-8 animate-fade [animation-delay:520ms] md:mt-12 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-[1.05rem] leading-relaxed text-bone/80">{hero.sub}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#request"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-bone px-6 font-mono text-xs tracking-[0.12em] text-night uppercase transition-colors hover:bg-olive-tint"
              >
                Start a project
                <ArrowDownRight className="size-4 transition-transform duration-500 group-hover:rotate-[-45deg]" aria-hidden />
              </a>
              <a
                href="#services"
                className="inline-flex h-12 items-center rounded-full border border-bone/30 bg-night/30 px-6 font-mono text-xs tracking-[0.12em] text-bone uppercase backdrop-blur-sm transition-colors hover:border-bone"
              >
                What I can build
              </a>
            </div>
          </div>
        </div>

        <div className="eyebrow flex items-end justify-between gap-6 border-t border-bone/15 pt-5 text-bone/60 animate-fade [animation-delay:700ms]">
          <span>{hero.disciplines.join(" · ")}</span>
          <span className="hidden sm:inline">Scroll · What I build</span>
        </div>
      </div>
    </header>
  );
}
