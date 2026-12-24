import type { Project } from "@/types/content";

/**
 * Case studies that stay off the site for now. The project is still listed, but
 * has no page and nothing links to one; its address leads to the project list
 * (next.config.ts). Take a slug out to publish the page again.
 *
 * - ourway: until OurWay has agreed the text.
 */
export const ON_HOLD = ["ourway"];

/**
 * Every project on the site, in the order it is shown. Facts come from each
 * project's own code, README and history (checked December 2026).
 *
 * To add one: append an entry and put its pictures in
 * /public/images/projects/<slug>/. Its case study page, sitemap entry and
 * homepage block are generated from the data here.
 */
const entries: Project[] = [
  {
    slug: "ourway",
    title: "OurWay",
    purpose: "Website and booking system for an organisation that runs hikes, trips and outdoor events in Greece.",
    status: "Pre-launch",
    statusNote: "Built and deployed. The public address shows a coming-soon page until OurWay opens in 2027.",
    year: "2026",
    role: "Solo: design, frontend, backend, database, deployment",
    stack: ["Next.js 16", "TypeScript", "PostgreSQL", "Supabase", "Zod", "GSAP", "Tailwind CSS", "Resend"],
    highlight: {
      title: "The last place can’t be booked twice",
      text: "Two people can ask for it in the same second. One database function locks that departure, counts the places already held and saves the request, so the second person gets the true answer.",
    },
    picture: {
      src: "/images/projects/ourway/live-desktop.jpg",
      alt: "The OurWay pre-launch page: the name in large serif letters over a film of hikers crossing a grassy mountainside",
      width: 1440,
      height: 900,
      caption: "What the public address shows until launch.",
    },
    phone: {
      src: "/images/projects/ourway/live-mobile.jpg",
      alt: "The same OurWay page on a phone",
      width: 390,
      height: 844,
    },
    links: { live: { label: "ourway-activities.gr", href: "https://ourway-activities.gr" } },
    caseStudy: {
      problem: [
        "OurWay needed a site that shows what a day outdoors with them feels like, and one place to receive requests for it.",
        "Its programme was still being decided. Nothing about activities, dates or prices could be written into the code, and the team had to be able to change all of it without me.",
      ],
      contribution: [
        "I designed and built all of it: the public site in Greek and English, the admin panel, the database, the emails and the deployment.",
        "In the admin panel the team writes excursions, sets dates and places, and answers requests. The first version went up in November 2026 and has grown through pull requests and 18 numbered database migrations since.",
      ],
      architecture: {
        title: "What happens to a booking request",
        intro: "There is no payment on the site. A visitor asks for places, and a person at OurWay confirms.",
        lanes: ["Browser", "Server", "Database", "Admin panel"],
        steps: [
          { lane: 0, title: "The visitor fills in the form", detail: "Checked in the browser first, against a Zod schema." },
          { lane: 1, title: "The server checks it again", detail: "Same schema, plus spam checks and a rate limit." },
          { lane: 2, title: "One function books the places", detail: "Locks the departure, counts held places, saves the request." },
          { lane: 3, title: "An admin confirms or declines", detail: "Places are counted again before a confirmation." },
          { lane: 1, title: "The customer gets an email", detail: "Only after the change has been saved." },
        ],
      },
      decisions: [
        {
          title: "Capacity is the database’s job",
          text: "The browser can show free places, but it can’t be trusted to count them. The check and the insert happen in one transaction that holds a lock on the departure. Requests for the same date queue up behind it, and each one sees the real number.",
          excerpt: {
            file: "supabase/migrations/0003_bookings.sql",
            code: "-- Lock the departure: concurrent requests for it queue up here.\nselect * into v_dep from public.departures\nwhere id = v_dep_id and excursion_id = v_ex.id\nfor update;",
          },
        },
        {
          title: "A request holds its places for 72 hours",
          text: "Unanswered requests would otherwise block a date for ever. After 72 hours the places are free again, but the request stays. An admin can still confirm it if there is room.",
        },
        {
          title: "Private by default",
          text: "Row-level security lets the public key read published content and nothing else. No visitor can read a booking, even through a mistake in the website’s code, because the rule sits in the database.",
        },
        {
          title: "Two languages that can’t drift apart",
          text: "The Greek and English texts are two files. A type check compares their shape, so a sentence missing in one language stops the build instead of reaching a visitor.",
        },
        {
          title: "Visitor statistics without a third party",
          text: "Nothing is recorded until the visitor agrees, and IP addresses are never stored. Declining later deletes what was recorded.",
        },
      ],
      difficulties: [
        {
          title: "People press the button twice",
          problem: "On a slow connection a second click could create a second booking.",
          solution:
            "Every form carries its own key. A repeat with the same key returns the first request’s reference, even when both arrive at the same moment.",
        },
        {
          title: "A way around the spam checks",
          problem:
            "The booking function could be called directly with the site’s public key, which skipped the rate limit and the spam checks on the server.",
          solution: "I took that permission away in a later migration. Only the server can submit a request now.",
        },
        {
          title: "A 30 MB background film",
          problem: "The hiking film looked right but cost every desktop visitor 30 MB, and phones 15 MB.",
          solution: "I re-encoded it to 16 MB and 9 MB with the same picture, and each visitor downloads only one version.",
        },
      ],
      state:
        "The full site runs behind a single switch. Turning it off replaces the coming-soon page with everything described here. I’m still working on it ahead of the launch.",
    },
  },
  {
    slug: "monothessaloniki",
    title: "Monothessaloniki",
    purpose: "A Monopoly-style board game set in Thessaloniki, for two to four players. A desktop application in Java.",
    status: "Complete",
    statusNote: "Playable from start to finish. The source is public.",
    year: "2026",
    role: "Solo: game design, architecture, interface, tests",
    stack: ["Java", "Swing", "Graphics2D"],
    highlight: {
      title: "Every square knows its own rule",
      text: "The game never asks what kind of square you landed on. It tells the square to act, and a property, a fine or a trip to jail each does its own thing.",
    },
    picture: {
      src: "/images/projects/monothessaloniki/board.png",
      alt: "The Monothessaloniki board: 32 squares named after places in Thessaloniki around a graffiti-style title",
      width: 1440,
      height: 1000,
      caption: "The board, exported by the game’s own drawing code.",
    },
    links: { source: "https://github.com/usernameforcodergood/Monothessaloniki" },
    caseStudy: {
      problem: [
        "The rules of a property game are simple one at a time: move, buy, pay rent, go to jail. Together they interrupt each other, and it’s easy to end up with one long method that knows about everything.",
        "The aim was a complete game with a real interface, where a rule can be added or changed without touching the rest.",
      ],
      contribution: [
        "I designed the board and wrote the game: 32 squares from Kamara to Tsimiski, metro stations, bus fines, jail, bankruptcy and ten “side quest” cards.",
        "It uses plain Java with no game library. The board, the pieces, the dice and the winners’ podium are drawn in code.",
      ],
      architecture: {
        title: "What happens in a turn",
        intro: "The window shows things and asks questions. The rules live elsewhere.",
        lanes: ["Window", "Game manager", "Square"],
        steps: [
          { lane: 0, title: "The player rolls", detail: "The dice animation plays first." },
          { lane: 1, title: "The piece moves", detail: "Pays the bonus when it passes the start." },
          { lane: 2, title: "The square acts", detail: "Offers itself for sale, charges rent, or draws a card." },
          { lane: 1, title: "The result is checked", detail: "Is anyone bankrupt? Is there a winner?" },
          { lane: 0, title: "The board is redrawn", detail: "New owners, positions and balances." },
        ],
      },
      decisions: [
        {
          title: "One method instead of a long list of cases",
          text: "Square is abstract and has a single action. Properties and taxes are classes of their own, and one-off squares such as jail are small functions passed in when the board is built.",
          excerpt: {
            file: "src/Square.java",
            code: "public abstract void executeAction(Player player, GameManager gameManager);",
          },
        },
        {
          title: "The rules can run without the window",
          text: "Turns, rent, jail and bankruptcy are in one class that has no buttons or dialogs. The seven tests play through movement, buying, rent, tax, bankruptcy, ranking and jail without opening the game.",
        },
        {
          title: "Weighted cards",
          text: "Each side quest has a weight, so small gains and losses come up often and “go to jail” rarely. A card can also have a limit: “go to the start” appears at most twice in a game.",
        },
      ],
      difficulties: [
        {
          title: "Cards that move you",
          problem: "A card can send a player to the nearest station or three squares back, in the middle of a turn that has already been played.",
          solution:
            "The new square’s own action runs again after a step back. A station card finds the next station ahead, pays the bonus if the start was passed, and charges double rent if someone owns it.",
        },
        {
          title: "Leaving the game early",
          problem: "When one player goes bankrupt, the others still have to be able to finish.",
          solution: "The player’s properties go back on sale, and the turn order skips anyone who is out.",
        },
      ],
      state: "Finished. It runs from Eclipse or from the command line, and the README explains both.",
    },
  },
  {
    slug: "grec-restaurant",
    title: "Grec Restaurant",
    purpose: "One-page website for a taverna with live music in Ladadika, Thessaloniki. I also work there, front of house.",
    status: "Pre-launch",
    statusNote: "Online for anyone with the link. It stays hidden from search engines until the restaurant launches it.",
    year: "2026",
    role: "Solo: design, development, deployment",
    stack: ["Next.js 15", "TypeScript", "Tailwind CSS"],
    highlight: {
      title: "Nothing unconfirmed gets published",
      text: "Opening hours carry a “verified” flag. Until it’s on, neither the page nor the data for search engines mentions them.",
    },
    picture: {
      src: "/images/projects/grec/live-desktop.jpg",
      alt: "The Grec website: a Greek headline over a photograph of the taverna’s dining room, with framed posters on a stone wall",
      width: 1440,
      height: 900,
    },
    links: {
      live: { label: "grec-restaurant.vercel.app", href: "https://grec-restaurant.vercel.app" },
      source: "https://github.com/usernameforcodergood/GrecRestaurant",
    },
    caseStudy: {
      problem: [
        "Someone choosing where to eat wants a few answers quickly: what kind of place it is, when it’s open, where it is and how to book. Grec’s were spread over a Facebook page and a few listing sites.",
        "The page had to answer them in Greek, on a phone, and still feel like the room itself.",
      ],
      contribution: [
        "I designed and built the page and deployed it on Vercel.",
        "I collected the restaurant’s facts, noted where each one came from, and had the opening hours confirmed by the owner.",
      ],
      architecture: {
        title: "How a fact reaches the page",
        intro: "The components contain no business facts. They only ask the configuration.",
        lanes: ["Configuration", "Check", "Website"],
        steps: [
          { lane: 0, title: "A fact is entered once", detail: "Phone, address, hours and music nights share one typed file." },
          { lane: 1, title: "Has it been confirmed?", detail: "Unconfirmed values are empty or marked as not verified." },
          { lane: 2, title: "Confirmed facts appear", detail: "On the page and in the structured data, from the same source." },
        ],
      },
      decisions: [
        {
          title: "One file for everything the owner might change",
          text: "A new phone number is a one-line edit, and TypeScript complains if a field is missing or misspelt.",
        },
        {
          title: "The menu button works before the menu exists",
          text: "There is no menu file yet. Until one is added, the button leads to a section that asks guests to call, so there is no dead link.",
        },
        {
          title: "Every photograph has a source",
          text: "Each picture is registered with its origin, alt text and focal point. The gallery’s filters come from that list, so a category appears only when it has a picture.",
        },
      ],
      difficulties: [
        {
          title: "Greek accents in the wrong place",
          problem: "The handwritten typeface looked right for a taverna, but it put the Greek accent marks in the wrong place.",
          solution: "I replaced it with the italic of Brygada 1918, which has proper Greek letters.",
        },
        {
          title: "A logo that was only a profile picture",
          problem: "There was no original logo file, only a 1000-pixel image with a background.",
          solution: "I cut it out and made small versions for the header. A vector original is on the list of things to ask for.",
        },
      ],
      state: "Finished on my side. Before launch it needs the menu, original photographs and the restaurant’s own domain.",
    },
  },
  {
    slug: "this-site",
    title: "This portfolio",
    purpose: "This website, with a mechanical gyroscope at its centre that is generated entirely in code.",
    status: "Ongoing",
    statusNote: "Rebuilt in December 2026. The source is public.",
    year: "2026",
    role: "Solo: direction, design, development",
    stack: ["Next.js 16", "React 19", "TypeScript", "Three.js", "React Three Fiber", "Tailwind CSS", "Supabase"],
    highlight: {
      title: "The gimbal really works",
      text: "Each ring hangs on bearings in the one around it and can only turn about that line. Taken apart and closed again, every part is back exactly where it was.",
    },
    picture: {
      src: "/images/gyroscope/study.webp",
      alt: "The gyroscope taken apart along its axis: two steel rings and a cradle on either side of an opened glass sphere with a lit core",
      width: 2400,
      height: 1350,
    },
    links: { source: "https://github.com/usernameforcodergood/biowebsite" },
    caseStudy: {
      problem: [
        "A portfolio should show how someone works, not only claim it. I wanted one object on the page that could be taken apart and still make sense.",
        "It is a gyroscope in its gimbal, the instrument that lets a ship or an aircraft know which way is up. Mine is a free interpretation, with six parts for the six areas I work in.",
      ],
      contribution: [
        "I set the direction, the structure and the content, and developed it with Claude Code as an AI pair.",
        "The contact form and the emails it sends are part of the same project.",
      ],
      architecture: {
        title: "How the object arrives on your screen",
        intro: "The page has to work on any device, whether or not the 3D version ever loads.",
        lanes: ["Server", "Browser", "Graphics card"],
        steps: [
          { lane: 0, title: "The page is already built", detail: "Plain HTML, with a photograph of the object in place." },
          { lane: 1, title: "The 3D code loads last", detail: "Only after everything else, and only if it’s wanted." },
          { lane: 1, title: "The parts are made", detail: "In short steps, to keep the page responsive." },
          { lane: 2, title: "The live object fades in", detail: "In exactly the same position as the photograph." },
          { lane: 1, title: "It stops when unseen", detail: "Off screen or in a hidden tab, drawing stops and the battery is left alone." },
        ],
      },
      decisions: [
        {
          title: "No model file",
          text: "Every part is generated when the page loads: the rings and their bearings, the engraved scale, the brush marks on the metal, the small gears inside the core.",
        },
        {
          title: "The photograph and the object line up",
          text: "Both are framed by the same square on the page, so one can replace the other without a jump. Visitors without WebGL keep the photograph. So do those who ask for less motion or save data, unless they choose to explore the object.",
        },
        {
          title: "Scrolling is left alone",
          text: "The object reacts to the page, never the other way round. There is no scroll-jacking. The opening plays once per visit, and any key, click or scroll cuts it short.",
        },
        {
          title: "A message never fails silently",
          text: "A project request goes straight to my inbox, files included. The page says thank you only once the mail service has accepted it. If that fails, the visitor is told next to the button and keeps what they wrote.",
        },
      ],
      difficulties: [
        {
          title: "Taking a gimbal apart",
          problem: "The rings sit inside each other at different angles. Pulled straight apart, they would pass through one another.",
          solution:
            "The bearings back out first and the rings turn into line. Each then travels only along its own axis, so whatever is inside passes through its opening.",
        },
        {
          title: "Metal that looks like metal",
          problem: "Polished steel shows nothing but its surroundings. In an empty scene it is either black or plastic.",
          solution:
            "The scene has a small studio of its own: a dark room with a few narrow lights, never seen directly, only reflected. The warm light comes from the lamp inside the core.",
        },
      ],
      state: "In use, and changing as I learn. New projects are added as data, without touching a component.",
    },
  },
  {
    slug: "it-consulting-site",
    title: "IT-consulting website",
    purpose: "A multi-page business site for an imagined IT-consulting company, built and published with WordPress.",
    status: "Practice",
    statusNote: "An exercise, not a client’s site.",
    year: "2025",
    role: "Solo",
    stack: ["WordPress"],
  },
];

export const projects = entries.map((p) => (ON_HOLD.includes(p.slug) ? { ...p, caseStudy: undefined } : p));

/** Projects with a page of their own. */
export const caseStudies = projects.filter((p) => p.caseStudy);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
