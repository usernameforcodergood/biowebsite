import type { ExperienceGroup, Picture } from "@/types/content";

/**
 * Experience, education and the short personal part. Taken from the CV
 * (November 2026). Keep facts as stated there: nothing added, nothing inflated.
 */

export const experience: ExperienceGroup[] = [
  {
    title: "Technical support",
    entries: [
      {
        role: "Videographer and technical support",
        organisation: "HR Community Conference 2025 (Skywalker.gr)",
        period: "2025",
        detail: "Recorded the sessions and gave speakers and organisers technical support on site.",
      },
    ],
  },
  {
    title: "Work with customers",
    entries: [
      {
        role: "Waiter, front of house",
        organisation: "GREC Restaurant",
        period: "2026 to now",
        detail: "Serve guests and coordinate orders with the kitchen during busy service.",
      },
      {
        role: "Sales assistant",
        organisation: "PUMA",
        period: "2026",
        detail: "Advised customers on footwear and clothing and supported daily store operations.",
      },
      {
        role: "Shop assistant",
        organisation: "Blue Lagoon Queen mini market",
        period: "2025",
        detail: "Served customers and ran the cash register.",
      },
    ],
  },
  {
    title: "Leading groups",
    entries: [
      {
        role: "Assistant Cub Scout leader",
        organisation: "Scouting, member since 2012",
        period: "Now",
        detail: "Coordinate and support children aged 6 to 11.",
      },
      {
        role: "Camp team leader",
        organisation: "Skouras Camp",
        period: "2024",
        detail: "Responsible for a group of children aged 6 to 15 from Ukraine during a seven-day camp.",
      },
    ],
  },
];

export const education = [
  {
    title: "BSc Applied Informatics",
    place: "University of Macedonia, Thessaloniki",
    period: "2024 to now",
    detail: "Computer Science and Technology.",
  },
  {
    title: "General high school diploma",
    place: "Graduated with 19.4 out of 20",
    period: "2024",
  },
];

export const training = [
  { title: "Web development fundamentals", detail: "Private training with a professional developer: HTML, CSS, JavaScript." },
  { title: "Sales and customer service", detail: "Fais Group seminars." },
  { title: "First aid", detail: "Hellenic Red Cross." },
];

export const languages = [
  { name: "Greek", level: "Native" },
  { name: "English", level: "C2 (ECPE, University of Michigan)" },
];

export const otherSkills = [
  "Windows and PC troubleshooting",
  "PC building and upgrades",
  "Teamwork",
  "Customer communication",
  "Working under time pressure",
];

export const distinctions = [
  {
    title: "Scout of the Nation",
    detail:
      "The highest distinction in Greek scouting, awarded by the President of the Hellenic Republic for personal development, community service and active citizenship.",
  },
  { title: "Basketball", detail: "Since 2016, with Aris Thessaloniki and Ionikos Ionias Diavaton." },
];

export const about = {
  paragraphs: [
    "I’m an Applied Informatics student in Thessaloniki, and I learn best by making things. Each project here taught me something a lecture hadn’t.",
    "Away from the screen I’ve been a scout since 2012, and I hold the Scout of the Nation distinction. When there’s time, I go up Mount Olympus.",
  ],
  portrait: {
    src: "/images/portraits/nikolaos.jpg",
    alt: "Nikolaos Chantziaras in a grey blazer, smiling, outside the University of Macedonia",
    width: 480,
    height: 480,
  } satisfies Picture,
  photo: {
    src: "/images/photography/olympus-stefani.jpg",
    alt: "The rock face of Stefani on Mount Olympus, lit orange by low sun under a pink cloud",
    width: 1660,
    height: 2212,
    caption: "Stefani, Mount Olympus. My own photograph.",
  } satisfies Picture,
};
