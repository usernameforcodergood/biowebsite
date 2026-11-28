import type { Photo } from "@/types/content";

/**
 * Photo library. Paths point to /public/images.
 *
 * Two sources, always credited:
 *   - "Personal" — Nikolaos's own photos (public/images/photography)
 *   - "OurWay archive" — photos from OurWay's activities (public/images/outdoors)
 * Metadata (including any location data) is stripped when photos are added.
 */

const OURWAY = "OurWay archive";
const PERSONAL = "Personal";

export const photos = {
  // ── Personal ──────────────────────────────────────────────────────────
  olympusSummitFlag: {
    src: "/images/photography/olympus-summit-flag.jpg",
    alt: "Two climbers in helmets on a rocky summit beside a sticker-covered pole flying the Greek flag, with ridges and haze far below",
    width: 1660,
    height: 2212,
    location: "Mytikas, Mount Olympus",
    credit: PERSONAL,
  },
  olympusStefani: {
    src: "/images/photography/olympus-stefani.jpg",
    alt: "The sheer rock face of Stefani, the Throne of Zeus, glowing orange in low sun under a cap of pink cloud",
    width: 1660,
    height: 2212,
    location: "Stefani, Mount Olympus",
    credit: PERSONAL,
  },
  olympusSummitSelfie: {
    src: "/images/photography/olympus-summit-selfie.jpg",
    alt: "Two climbers in helmets grinning on a summit of grey rock, one with arms spread wide, mountains and the sea behind them",
    width: 2212,
    height: 1660,
    location: "Mount Olympus",
    credit: PERSONAL,
  },
  olympusRidges: {
    src: "/images/photography/olympus-ridges.jpg",
    alt: "Jagged grey limestone ridges rising into a sky of white and grey cloud",
    width: 1660,
    height: 2212,
    location: "Mount Olympus",
    credit: PERSONAL,
  },
  olympusSummitView: {
    src: "/images/photography/olympus-summit-view.jpg",
    alt: "The view from a rocky summit across forested ridges to the coastline and the sea beneath heavy clouds",
    width: 1660,
    height: 2212,
    location: "Mount Olympus",
    credit: PERSONAL,
  },
  snowAscent: {
    src: "/images/photography/snow-ascent.jpg",
    alt: "A hiker in a red jacket walking across a wide snowfield toward white peaks and a billowing cloud under a deep blue sky",
    width: 1660,
    height: 2212,
    location: "TODO: location",
    credit: PERSONAL,
  },
  romeColosseum: {
    src: "/images/photography/rome-colosseum.jpg",
    alt: "Nikolaos smiling at night in front of the illuminated arches of the Colosseum",
    width: 1200,
    height: 1600,
    location: "Rome, Italy",
    credit: PERSONAL,
  },
  scoutCeremony: {
    src: "/images/photography/scout-ceremony.jpg",
    alt: "Scouts in blue uniforms and neckerchiefs at a formal ceremony in an ornate hall, a young scout shaking hands with an official in a suit",
    width: 2352,
    height: 1568,
    location: "TODO: confirm — Scout of the Nation ceremony?",
    credit: PERSONAL,
  },

  // ── OurWay archive ────────────────────────────────────────────────────
  autumnPath: {
    src: "/images/outdoors/autumn-path.jpg",
    alt: "A path through an autumn forest, yellow leaves overhead and pine-covered hills beyond",
    width: 2400,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  cairnClouds: {
    src: "/images/outdoors/cairn-clouds.jpg",
    alt: "A stone cairn on a summit above a sea of clouds, with a mountain ridge on the horizon",
    width: 1922,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  caveChapel: {
    src: "/images/outdoors/cave-chapel.jpg",
    alt: "A small whitewashed chapel built into the overhang of a rock cave",
    width: 2400,
    height: 1800,
    location: "TODO: location",
    credit: OURWAY,
  },
  coastTrail: {
    src: "/images/outdoors/coast-trail.jpg",
    alt: "A hiker on a green mountain trail with the sea and distant mountains below",
    width: 1122,
    height: 1402,
    location: "TODO: location",
    credit: OURWAY,
  },
  everestBaseCamp: {
    src: "/images/outdoors/everest-base-camp.jpg",
    alt: "Three hikers at Everest Base Camp holding an OurWay flag beneath prayer flags and snow peaks",
    width: 1121,
    height: 1404,
    location: "Everest Base Camp, Nepal",
    credit: OURWAY,
  },
  fogForest: {
    src: "/images/outdoors/fog-forest.jpg",
    alt: "A lone figure walking through a beech forest in dense fog",
    width: 1920,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  forestBridge: {
    src: "/images/outdoors/forest-bridge.jpg",
    alt: "A group of hikers on a wooden bridge in a green forest",
    width: 2400,
    height: 1800,
    location: "TODO: location",
    credit: OURWAY,
  },
  refugeEvening: {
    src: "/images/outdoors/refuge-evening.jpg",
    alt: "A large group posing together indoors, in a room with wooden furniture and framed pictures",
    width: 2400,
    height: 1006,
    location: "TODO: location",
    credit: OURWAY,
  },
  ridgeCrest: {
    src: "/images/outdoors/ridge-crest.jpg",
    alt: "A line of hikers reaching the top of a bare, grassy hill under a wide sky full of clouds",
    width: 2400,
    height: 1604,
    location: "TODO: location",
    credit: OURWAY,
  },
  slopeAscent: {
    src: "/images/outdoors/slope-ascent.jpg",
    alt: "Hikers with poles climbing a steep grassy ridge in single file",
    width: 2400,
    height: 1604,
    location: "TODO: location",
    credit: OURWAY,
  },
  stoneLane: {
    src: "/images/outdoors/stone-lane.jpg",
    alt: "A stone-paved village lane with a blue-shuttered stone house and flowers",
    width: 2400,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  summitFlag: {
    src: "/images/outdoors/summit-flag.jpg",
    alt: "A large group of hikers on a rocky summit holding an OurWay flag, with snow-capped mountains behind them",
    width: 2400,
    height: 1800,
    location: "TODO: location",
    credit: OURWAY,
  },
  summitMarker: {
    src: "/images/outdoors/summit-marker.jpg",
    alt: "A hiker standing on a summit marker pillar with mountains stretching to the horizon",
    width: 1604,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  waterfallCliff: {
    src: "/images/outdoors/waterfall-cliff.jpg",
    alt: "A thin waterfall falling down a layered limestone cliff",
    width: 1920,
    height: 2400,
    location: "TODO: location",
    credit: OURWAY,
  },
  trailClimb: {
    src: "/images/outdoors/trail-climb.jpg",
    alt: "Hikers walking up a grassy mountain trail",
    width: 2400,
    height: 1604,
    location: "TODO: location",
    credit: OURWAY,
  },
} satisfies Record<string, Photo>;

/**
 * The establishing shot on the home page: a slow sequence of personal
 * photographs. `focus` is the CSS object-position that keeps the subject in
 * view when a portrait photo fills the wide frame. The first slide is also
 * the intro loader's image, so the two must stay identical.
 */
export const heroSequence: Array<Photo & { focus: string }> = [
  { ...photos.olympusStefani, focus: "50% 62%" },
  { ...photos.olympusSummitView, focus: "50% 58%" },
  { ...photos.snowAscent, focus: "50% 58%" },
  { ...photos.olympusRidges, focus: "50% 55%" },
];
