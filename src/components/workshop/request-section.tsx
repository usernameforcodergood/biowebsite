import { site } from "@/content/site";
import { requestCopy } from "@/content/workshop";
import { InquiryForm } from "./inquiry-form";
import { Accent, display, Label } from "./type";

/** The heart of the page: a short, human introduction beside the form. */
export function RequestSection() {
  return (
    <section id="request" aria-labelledby="request-title" className="container-page scroll-mt-20 pt-28 md:pt-44">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Label number="07">Start a project</Label>
            <h2 id="request-title" className={`${display} mt-6 text-[clamp(2.5rem,5vw,4.25rem)]`}>
              {requestCopy.title.before} <Accent>{requestCopy.title.accent}</Accent>
            </h2>
            <p className="mt-6 max-w-md text-[1.025rem] leading-relaxed text-bone/75">{requestCopy.lede}</p>

            <div className="mt-10 border-t border-night-line pt-6">
              <h3 className="eyebrow text-bone-mute">What happens next</h3>
              <ol className="mt-4 flex flex-col gap-3">
                {requestCopy.next.map((line, i) => (
                  <li key={line} className="flex gap-4 text-[0.95rem] leading-snug text-bone/80">
                    <span className="font-mono text-xs text-bone-mute">{String(i + 1).padStart(2, "0")}</span>
                    {line}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border-t border-night-line pt-6">
              <h3 className="eyebrow text-bone-mute">Prefer email?</h3>
              <a
                href={`mailto:${site.email}`}
                className="mt-3 inline-block font-serif text-xl break-all text-bone decoration-1 underline-offset-4 hover:underline"
              >
                {site.email}
              </a>
            </div>
            <p className="mt-8 max-w-sm text-xs leading-relaxed text-bone-mute">{requestCopy.privacy}</p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <InquiryForm />
        </div>
      </div>
    </section>
  );
}
