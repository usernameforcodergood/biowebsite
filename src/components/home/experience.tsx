import { education, experience, languages, training } from "@/content/profile";

/** Roles outside software, named for what they are, then education. */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative z-20 bg-graphite">
      <div className="container-page py-24 md:py-36">
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="experience-title" className="title-lg">
              Experience
            </h2>
            <p className="lede mt-4 max-w-[34ch]">
              My software work so far is the projects above. These are the jobs and responsibilities alongside it.
            </p>
          </div>
          <div className="flex flex-col gap-14 lg:col-span-8">
            {experience.map((group) => (
              <div key={group.title}>
                <h3 className="title-md">{group.title}</h3>
                <ul className="mt-5">
                  {group.entries.map((entry) => (
                    <li
                      key={entry.role}
                      className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[1fr_auto] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_7rem]"
                    >
                      <div>
                        <p className="font-medium">{entry.role}</p>
                        <p className="text-[0.9688rem] text-bone-mute">{entry.organisation}</p>
                      </div>
                      <p className="text-bone-soft max-lg:order-last sm:max-lg:col-span-2">{entry.detail}</p>
                      <p className="text-[0.9688rem] text-bone-mute tabular-nums lg:text-right">{entry.period}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-24 grid gap-x-10 gap-y-12 border-t border-line pt-12 md:mt-32 lg:grid-cols-12">
          <h2 className="title-lg lg:col-span-4">Education</h2>
          <ul className="flex flex-col gap-8 lg:col-span-5">
            {education.map((entry, i) => (
              <li key={entry.title}>
                <h3 className={i === 0 ? "title-md" : "font-medium"}>{entry.title}</h3>
                <p className="mt-1 text-bone-soft">{entry.place}</p>
                <p className="text-[0.9688rem] text-bone-mute">
                  {entry.period}
                  {entry.detail && `. ${entry.detail}`}
                </p>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-8 lg:col-span-3">
            <div>
              <h3 className="font-medium">Training</h3>
              <p className="mt-1 text-bone-soft">{training[0].title}</p>
              <p className="text-[0.9688rem] text-bone-mute">{training[0].detail}</p>
            </div>
            <div>
              <h3 className="font-medium">Languages</h3>
              {languages.map((l) => (
                <p key={l.name} className="mt-1 text-bone-soft">
                  {l.name}, {l.level.charAt(0).toLowerCase() === "n" ? l.level.toLowerCase() : l.level}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
