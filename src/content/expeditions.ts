import type { ArchivePhoto } from "@/types/content";
import { photos } from "./photos";

/**
 * The Expedition Archive. Add a photo: drop it into /public/images/outdoors,
 * register it in photos.ts, then list it here with a category.
 */
const P = photos;

export const expeditionArchive: ArchivePhoto[] = [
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

export const archiveCategories = ["All", "Summits", "Trails", "Forests", "People", "Places"] as const;

/** The Beyond page's chapters — facts from the CV. */
export const beyondChapters = [
  {
    numeral: "I",
    title: "Scouting",
    since: "Since 2012",
    body: "More than a decade in scouting, from scout to assistant leader in the Cub Scout section, coordinating and supporting children aged 6–11. In recognition, the Scout of the Nation distinction — the highest in Greek scouting, awarded by the President of the Hellenic Republic for personal development, community service and active citizenship.",
    image: P.forestBridge,
  },
  {
    numeral: "II",
    title: "Camps & volunteering",
    since: "2024",
    body: "Team leader at Skouras Camp, responsible for a group of children aged 6–15 from Ukraine during a seven-day camp.",
    image: P.refugeEvening,
  },
  {
    numeral: "III",
    title: "Mountains & trails",
    since: "Ongoing",
    body: "TODO: the trails and summits that matter to you — where you've been, who you went with, what you're planning next.",
    image: P.cairnClouds,
  },
  {
    numeral: "IV",
    title: "Basketball",
    since: "Since 2016",
    body: "A team sport for ten years and counting, with Aris Thessaloniki and Ionikos Ionias Diavaton.",
    image: P.slopeAscent,
  },
];
