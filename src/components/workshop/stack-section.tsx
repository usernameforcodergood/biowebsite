import { Reveal } from "@/components/animations/reveal";
import { skills } from "@/content/biography";
import { Accent, display, Label } from "./type";

const DEV_GROUPS = ["Web", "Programming", "AI tools", "Tools", "Hardware"];

/** Technologies and tools, as a plain spec sheet — taken from the CV, nothing added. */
export function StackSection() {
  const groups = DEV_GROUPS.map((g) => skills.find((s) => s.group === g)).filter((g) => g !== undefined);

  return (
    <section id="stack" aria-labelledby="stack-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <Label number="04">Technologies & tools</Label>
          <h2 id="stack-title" className={`${display} mt-6 text-[clamp(2.5rem,5vw,4.25rem)]`}>
            The <Accent>toolbox.</Accent>
          </h2>
          <p className="mt-6 max-w-sm text-[0.975rem] leading-relaxed text-bone/70">
            What I build with today. I pick the tool for the job — and I&rsquo;m open about what I&rsquo;m still learning.
          </p>
        </div>
        <Reveal className="md:col-span-7 md:col-start-6">
          <dl className="border-t border-night-line font-mono">
            {groups.map((g) => (
              <div key={g.group} className="grid gap-3 border-b border-night-line py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <dt className="text-xs tracking-[0.14em] text-bone-mute uppercase sm:pt-1">{g.group}</dt>
                <dd className="flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-bone/90">
                  {g.items.map((item) => (
                    <span key={item} className="before:mr-2 before:text-bone/30 before:content-['›']">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
