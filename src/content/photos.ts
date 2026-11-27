import type { Photo } from "@/types/content";

/**
 * Photo library. Paths point to /public/images.
 *
 * The outdoor photos currently come from the OurWay archive and are credited
 * as such. Swap `credit` to "Personal" (and fill `location` / `year`) only for
 * photos from Nikolaos's own trips.
 */

const OURWAY = "OurWay archive";

export const photos = {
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

export const heroVideo = {
  poster: "/videos/hero-poster.jpg",
  sources: [
    { src: "/videos/hero-854.mp4", media: "(max-width: 767px)" },
    { src: "/videos/hero-1440.mp4" },
  ],
  caption: "Kissavos, Greece",
  credit: OURWAY,
};
