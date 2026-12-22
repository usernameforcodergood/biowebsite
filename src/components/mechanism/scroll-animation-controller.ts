import { mixPose, type PartId, type Pose, POSES } from "./parts";

/**
 * Reads the page and says what the object should do at a given scroll
 * position. It only ever listens: the page scrolls natively, and nothing here
 * moves or holds it.
 */

interface Square {
  x: number;
  y: number;
  size: number;
}

export interface PageLayout {
  heroEnd: number;
  hero: Square;
  sectionTop: number;
  sectionHeight: number;
  section: Square;
  parts: Array<{ id: PartId; element: HTMLElement; middle: number }>;
}

export interface Direction {
  /** Which part of the page the object is seen through, if any. */
  zone: "hero" | "section" | null;
  frame?: Square;
  pose?: Pose;
  /** The part whose text is nearest the middle of the screen. */
  reading: PartId | null;
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Measures the squares marked `data-stage`. Null on pages without them. */
export function measurePage(): PageLayout | null {
  const hero = document.querySelector<HTMLElement>('[data-stage="hero"]');
  const section = document.querySelector<HTMLElement>('[data-stage="apart"]');
  const heroSection = hero?.closest("section");
  const apartSection = section?.closest("section");
  if (!hero || !section || !heroSection || !apartSection) return null;
  const pinned = (el: HTMLElement): Square => {
    const { left, width } = el.getBoundingClientRect();
    return { x: left, y: Number.parseFloat(getComputedStyle(el).top) || 0, size: width };
  };
  return {
    heroEnd: heroSection.offsetHeight,
    hero: pinned(hero),
    sectionTop: apartSection.getBoundingClientRect().top + scrollY,
    sectionHeight: apartSection.offsetHeight,
    section: pinned(section),
    parts: [...document.querySelectorAll<HTMLElement>("[data-part]")].map((element) => {
      const rect = element.getBoundingClientRect();
      return { id: element.dataset.part as PartId, element, middle: rect.top + scrollY + rect.height / 2 };
    }),
  };
}

export function direct(layout: PageLayout, exploring: boolean): Direction {
  const y = scrollY;
  const vh = innerHeight;

  if (y < layout.heroEnd) {
    const tall = innerWidth < innerHeight;
    const start = exploring ? (tall ? POSES.exploreTall : POSES.explore) : POSES.hero;
    // On a tall screen there is no room beside the object, so it only recedes.
    const end = tall ? { ...POSES.heroEnd, x: 0.35, y: 0.7 } : POSES.heroEnd;
    return {
      zone: "hero",
      frame: layout.hero,
      pose: mixPose(start, end, ease(clamp(y / layout.heroEnd))),
      reading: null,
    };
  }

  if (y + vh <= layout.sectionTop || y >= layout.sectionTop + layout.sectionHeight) return { zone: null, reading: null };

  const enter = ease(clamp((y + vh - layout.sectionTop) / (vh * 0.95)));
  const through = clamp((y + vh / 2 - layout.sectionTop) / layout.sectionHeight);
  const pose = mixPose({ ...POSES.apart, explode: 0.3, yaw: 0.85 }, POSES.apart, enter);

  let reading: PartId | null = null;
  if (layout.section.x > innerWidth * 0.3) {
    let best = vh * 0.42;
    for (const part of layout.parts) {
      const distance = Math.abs(part.middle - (y + vh * 0.5));
      if (distance < best) {
        best = distance;
        reading = part.id;
      }
    }
  }
  return {
    zone: "section",
    frame: layout.section,
    pose: { ...pose, yaw: pose.yaw + (through - 0.5) * 0.22, tilt: (through - 0.5) * 0.16 },
    reading,
  };
}
