/**
 * The site has two modes — two sides of the same person:
 *   CV        → who I am professionally (recruiters, employers, academia)
 *   Developer → what I can create (clients, collaborators, developers)
 *
 * Each mode has its own route, so links, back/forward and sharing just work.
 * On shared pages (About, Work, Notes…) the last chosen mode is kept, stored
 * in localStorage and applied to <html data-mode> before first paint.
 */

export type Mode = "cv" | "developer";

export const MODE_STORAGE_KEY = "nc-mode";
export const MODE_EVENT = "nc:mode";
export const DEFAULT_MODE: Mode = "developer";

export const MODE_HOME: Record<Mode, string> = { cv: "/cv", developer: "/developer" };

export function modeFromPath(pathname: string): Mode | null {
  if (pathname === "/cv" || pathname.startsWith("/cv/")) return "cv";
  if (pathname === "/developer" || pathname.startsWith("/developer/") || pathname.startsWith("/workshop")) return "developer";
  return null;
}

/** Sections that mean the same thing in both modes, so switching keeps your place. */
const TO_CV: Record<string, string> = { request: "contact", stack: "skills", services: "skills", work: "experience", intro: "about" };
const TO_DEVELOPER: Record<string, string> = { contact: "request", skills: "stack", experience: "work", about: "intro" };

/** Where the switch should take you from the current page. */
export function switchHref(target: Mode, pathname: string, hash = ""): string {
  const current = modeFromPath(pathname);
  const section = hash.replace(/^#/, "");
  if (current && current !== target && section) {
    const mapped = (target === "cv" ? TO_CV : TO_DEVELOPER)[section];
    if (mapped) return `${MODE_HOME[target]}#${mapped}`;
  }
  return MODE_HOME[target];
}

/**
 * Inline, render-blocking script: decides the mode before the first paint so
 * the navigation never flashes the wrong variant.
 */
export const modeScript = `(function(){try{var p=location.pathname,d=document.documentElement,m=null;if(p==='/cv'||p.indexOf('/cv/')===0)m='cv';else if(p==='/developer'||p.indexOf('/developer/')===0||p.indexOf('/workshop')===0)m='developer';if(m){localStorage.setItem('${MODE_STORAGE_KEY}',m)}else{m=localStorage.getItem('${MODE_STORAGE_KEY}');if(m!=='cv'&&m!=='developer')m='${DEFAULT_MODE}'}d.dataset.mode=m}catch(e){document.documentElement.dataset.mode='${DEFAULT_MODE}'}})();`;
