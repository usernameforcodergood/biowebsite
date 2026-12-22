import Image from "next/image";
import Link from "next/link";
import { about } from "@/content/profile";

/** The personal part, kept short on purpose. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative z-20 bg-smoke">
      <div className="grid items-stretch lg:grid-cols-12">
        <figure className="relative min-h-[60svh] lg:col-span-5 lg:min-h-[42rem]">
          <Image
            src={about.photo.src}
            alt={about.photo.alt}
            fill
            sizes="(min-width: 64rem) 42vw, 100vw"
            className="object-cover object-[60%_72%]"
          />
        </figure>
        <div className="flex flex-col justify-center px-[clamp(1.25rem,4.5vw,4.5rem)] py-20 lg:col-span-7 lg:py-28 lg:pl-20">
          <Image
            src={about.portrait.src}
            alt={about.portrait.alt}
            width={about.portrait.width}
            height={about.portrait.height}
            sizes="9rem"
            className="size-36 rounded-[4px]"
          />
          <h2 id="about-title" className="title-lg mt-8">
            About me
          </h2>
          <div className="lede mt-5 flex max-w-[44ch] flex-col gap-5">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <p className="mt-8 text-[0.9688rem] text-bone-mute">
            Picture: {about.photo.caption} The formal version of all this is on{" "}
            <Link href="/cv" className="link">
              my CV
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
