import type { Metadata, Viewport } from "next";
import { SmoothScroll } from "@/components/animations/smooth-scroll";
import { IntroLoader } from "@/components/hero/intro-loader";
import { SiteFooter } from "@/components/navigation/site-footer";
import { ModeSync } from "@/components/navigation/mode-switch";
import { modeScript } from "@/lib/mode";
import { SiteHeader } from "@/components/navigation/site-header";
import { AltitudeMeter } from "@/components/ui/altitude-meter";
import { ConsoleNote } from "@/components/ui/console-note";
import { site, socials } from "@/content/site";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#f3f0e8",
  colorScheme: "light",
};

/**
 * Runs before first paint: decides whether the intro plays. It plays only
 * when the visit starts on the home page, once per session (the flag is set
 * immediately, so a reload mid-intro skips it), and never for reduced motion.
 * A timeout releases the page even if the app bundle fails to load.
 */
const introScript = `(function(){var d=document.documentElement;try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;var s=sessionStorage.getItem('nc-intro');var home=location.pathname==='/';var play=home&&!r&&!s;d.dataset.intro=play?'playing':'skip';if(play)sessionStorage.setItem('nc-intro','1')}catch(e){d.dataset.intro='skip'}setTimeout(function(){if(d.dataset.intro==='playing'){d.dataset.intro='done';d.dataset.introComplete='1';window.dispatchEvent(new Event('nc:intro-done'));window.dispatchEvent(new Event('nc:intro-complete'))}},9000)})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  description: site.description,
  sameAs: socials.filter((s) => s.icon !== "mail").map((s) => s.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SmoothScroll>
          <IntroLoader />
          <ModeSync />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <AltitudeMeter />
          <ConsoleNote />
        </SmoothScroll>
      </body>
    </html>
  );
}
