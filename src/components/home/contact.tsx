import { ButtonLink } from "@/components/ui/button";
import { CopyEmail } from "@/components/ui/copy-email";
import { SocialIcon } from "@/components/ui/icons";
import { site, socials } from "@/content/site";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative z-20 bg-graphite">
      <div className="container-page py-28 md:py-44">
        <h2 id="contact-title" className="title-lg">
          Get in touch
        </h2>
        <p className="lede mt-4 max-w-[44ch]">{site.availability}. Write in Greek or English.</p>

        <p className="mt-12 md:mt-16">
          <a href={`mailto:${site.email}`} className="contact-email link">
            {site.email}
          </a>
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <CopyEmail email={site.email} />
          <ButtonLink href="/contact" quiet>
            Send project details
          </ButtonLink>
        </div>

        <ul className="mt-14 flex flex-wrap gap-x-10 gap-y-4">
          {socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="link inline-flex items-center gap-2.5 text-lg">
                <SocialIcon icon={s.icon} className="size-5" />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
