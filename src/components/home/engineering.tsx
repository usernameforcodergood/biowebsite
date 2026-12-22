import Image from "next/image";
import Link from "next/link";
import { engineering } from "@/content/engineering";
import { getProject } from "@/content/projects";
import still from "../../../public/images/gyroscope/apart.webp";

/**
 * What I work with, area by area, beside the gyroscope taken apart. The section
 * has no background on the side where the live object shows through; on small
 * screens the object gets a screen of its own, above the text.
 */
export function Engineering() {
  return (
    <section id="engineering" aria-labelledby="engineering-title" className="relative z-10 overflow-x-clip">
      <div className="lg:container-page lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="h-[100svh] lg:order-last lg:col-span-7 lg:h-auto">
          <div data-stage="apart" className="stage-apart">
            <Image
              src={still}
              alt="The same gyroscope taken apart along its axis, from the top: outer ring, inner ring, glass core, cradle and middle ring"
              sizes="(min-width: 64rem) 74vw, 134vw"
              className="mechanism-still"
            />
          </div>
        </div>

        <div className="bg-graphite max-lg:container-page max-lg:pt-20 lg:col-span-5 lg:bg-transparent lg:pt-[24svh] lg:pb-[26svh]">
          <h2 id="engineering-title" className="title-lg">
            How it fits together
          </h2>
          <p className="lede mt-4 max-w-[38ch]">
            The gyroscope has six parts, one for each area I work in. Everything listed here was used in a project above or
            is on my CV.
          </p>

          <ul className="mt-14 flex flex-col gap-14 max-lg:pb-24 lg:mt-20 lg:gap-24">
            {engineering.map((area) => (
              <li key={area.part} data-part={area.part} className="part">
                <h3 className="title-md">{area.title}</h3>
                <p className="mt-1 text-[0.9688rem] text-bone-mute">{area.partRole}</p>
                <p className="mt-4 max-w-[52ch] text-bone-soft">{area.detail}</p>
                <p className="mt-4 max-w-[52ch] font-medium">{area.items.join(", ")}</p>
                <p className="mt-3 text-[0.9688rem] text-bone-mute">
                  Used in{" "}
                  {area.usedIn.map((slug, i) => {
                    const { title, caseStudy } = getProject(slug)!;
                    return (
                      <span key={slug}>
                        {i > 0 && (i === area.usedIn.length - 1 ? " and " : ", ")}
                        {caseStudy ? (
                          <Link href={`/projects/${slug}`} className="link">
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </span>
                    );
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
