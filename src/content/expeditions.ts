import type { ArchivePhoto } from "@/types/content";
import { photos } from "./photos";

/**
 * The Expedition Archive. Add a photo: drop it into /public/images/photography
 * (personal) or /public/images/outdoors (OurWay), register it in photos.ts,
 * then list it here with a category. Personal photographs come first.
 */
const P = photos;

export const expeditionArchive: ArchivePhoto[] = [
  // Personal
  { id: "olympus-summit-flag", category: "Summits", ...P.olympusSummitFlag },
  { id: "olympus-stefani", category: "Summits", ...P.olympusStefani },
  { id: "olympus-summit-selfie", category: "Summits", ...P.olympusSummitSelfie },
  { id: "olympus-summit-view", category: "Summits", ...P.olympusSummitView },
  { id: "olympus-ridges", category: "Trails", ...P.olympusRidges },
  { id: "snow-ascent", category: "Trails", ...P.snowAscent },
  { id: "scout-ceremony", category: "People", ...P.scoutCeremony },
  { id: "rome-colosseum", category: "Travel", ...P.romeColosseum },
  // OurWay archive
  { id: "cairn-clouds", category: "Summits", ...P.cairnClouds },
  { id: "summit-flag", category: "Summits", ...P.summitFlag },
  { id: "summit-marker", category: "Summits", ...P.summitMarker },
  { id: "everest-base-camp", category: "Summits", ...P.everestBaseCamp },
  { id: "ridge-crest", category: "Trails", ...P.ridgeCrest },
  { id: "slope-ascent", category: "Trails", ...P.slopeAscent },
  { id: "trail-climb", category: "Trails", ...P.trailClimb },
  { id: "coast-trail", category: "Trails", ...P.coastTrail },
  { id: "fog-forest", category: "Forests", ...P.fogForest },
  { id: "autumn-path", category: "Forests", ...P.autumnPath },
  { id: "waterfall-cliff", category: "Forests", ...P.waterfallCliff },
  { id: "forest-bridge", category: "People", ...P.forestBridge },
  { id: "refuge-evening", category: "People", ...P.refugeEvening },
  { id: "stone-lane", category: "Places", ...P.stoneLane },
  { id: "cave-chapel", category: "Places", ...P.caveChapel },
];

export const archiveCategories = ["All", "Summits", "Trails", "Forests", "People", "Places", "Travel"] as const;

/** The Beyond page's chapters — facts from the CV and Nikolaos's own photos. */
export const beyondChapters = [
  {
    numeral: "I",
    title: "Scouting",
    since: "Since 2012",
    body: "More than a decade in scouting, from scout to assistant leader in the Cub Scout section, coordinating and supporting children aged 6–11. In recognition, the Scout of the Nation distinction — the highest in Greek scouting, awarded by the President of the Hellenic Republic for personal development, community service and active citizenship.",
    image: P.scoutCeremony,
  },
  {
    numeral: "II",
    title: "Mount Olympus",
    since: "Greece's highest mountain",
    body: "Helmets on for the final scramble to Mytikas, the summit at 2,918 m, with the Greek flag on its sticker-covered pole and the sea far below. And Stefani — the Throne of Zeus — glowing in low sun beneath a cap of cloud.",
    image: P.olympusSummitFlag,
  },
  {
    numeral: "III",
    title: "Camps & volunteering",
    since: "2024",
    body: "Team leader at Skouras Camp, responsible for a group of children aged 6–15 from Ukraine during a seven-day camp.",
    image: P.forestBridge,
  },
  {
    numeral: "IV",
    title: "Travel",
    since: "Rome, and counting",
    body: "TODO: the places you've travelled to and what stayed with you.",
    image: P.romeColosseum,
  },
];
