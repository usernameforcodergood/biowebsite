# Nikolaos Chantziaras

Developer portfolio: case studies first, a short personal part, and a mechanical gyroscope at the centre that is generated in code.

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Three.js with React Three Fiber. Hosted on Vercel. Project requests arrive by email through Resend, and can be stored in Supabase as well.

## Develop

```bash
npm install
npm run dev         # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

The site runs without any environment variables. Only the request form needs them (see below).

## Pages

| Route | What it is |
| --- | --- |
| `/` | First screen, selected work, engineering, experience, education, about, contact |
| `/projects/<slug>` | Case study, generated from `src/content/projects.ts` |
| `/contact` | Project request form |
| `/cv` | CV as plain facts; prints to two pages |

Addresses from earlier versions (`/about`, `/notes`, `/developer`…) redirect; see `next.config.ts`.

## Editing content

All text lives in `src/content/`, never in components:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, email, links, navigation, availability |
| `projects.ts` | Every project and case study |
| `engineering.ts` | The six areas, and which projects back them up |
| `profile.ts` | Experience, education, training, languages, about |

What is still missing is listed in [docs/content-needed.md](docs/content-needed.md).

### Add a project

1. Put its pictures in `public/images/projects/<slug>/`.
2. Add an entry to `src/content/projects.ts`. TypeScript tells you what is required (`src/types/content.ts` explains each field).
3. With a `caseStudy` it gets a page, a sitemap entry and links. Without one it is only listed. To take a case study off the site for a while, add its slug to `ON_HOLD` in the same file.

New projects appear in the "Also" list on the homepage. To give one a large block, add its slug to `FEATURED` in `src/components/home/selected-work.tsx` along with a layout.

Leave a field out rather than guess: empty fields don't render.

## The gyroscope

`src/components/mechanism/`

| File | What it does |
| --- | --- |
| `parts.ts` | The six parts and the poses. No three.js, so the page can use it |
| `motion.ts` | The gimbal and the exploded view as plain maths |
| `gears.ts` | Tooth profiles for the small gears in the core |
| `geometry.ts`, `materials.ts` | Make every shape, metal and texture in code |
| `rings.tsx`, `central-core.tsx`, `mechanical-connectors.tsx`, `platform.tsx` | The parts, as React Three Fiber components |
| `lighting-rig.tsx` | Lights, shadow, and the studio the metal reflects |
| `mechanical-gyroscope.tsx` | Puts the parts together |
| `interaction-controller.ts` | Eases scroll, pointer, drag and exploring into movement |
| `scene.tsx` | Renderer, camera, quality. Everything above loads with this file |
| `render-loop.ts` | Decides when to draw a frame, and eases off on slow devices |
| `scroll-animation-controller.ts` | Reads the page and says how the object should be held |
| `pointer-input.ts`, `store.ts`, `explore-mechanism-control.tsx`, `mechanism-surface.tsx` | The controls on the page |
| `stage.tsx` | Decides whether and when to load the scene, and connects it to the page |

- The page is served with still images. The 3D code loads after the page is idle, builds the object in small steps, and the canvas fades in exactly over the still.
- The first visit to the homepage in a session opens with an intro (`src/components/home/intro.tsx`, styles under "Intro" in `globals.css`): the first screen in miniature with a count to 100, which then grows into the real one. It waits up to 3.2 seconds for the live object, and is skipped with reduced motion, for links to a section, on very low screens and without JavaScript. To see it again, open a new tab or delete `nc-intro` from session storage.
- Without WebGL (or with only a slow software version) the stills stay and the explore button doesn't appear.
- With reduced motion or data saving the stills stay too, and the 3D code is fetched only when the visitor presses "Explore mechanism". With reduced motion nothing then moves unless they move it.
- Rendering stops when the object is off screen. At rest it draws 30 frames a second, and 60 only while something is under way. A device that can't keep up gets a lower resolution, then fewer shadow updates, then 30 frames at most. Phones get simpler shapes and metals and no shadows.
- On the first screen the object can be taken by hand. It keeps to its bearings: sideways it turns on its cable, up and down the middle ring tips in the outer one. How heavy it feels is set by `HEAVY` in `interaction-controller.ts`.
- Positions are never accumulated: they follow from the clock and the explode amount, so closing the object puts every part back exactly.
- The object is framed by the squares marked `data-stage`. To move or resize it, change `.stage-hero` / `.stage-apart` in `globals.css`, or the poses in `parts.ts`.

After changing the object, its lights or a pose, photograph it again (needs Chrome and a running dev server):

```bash
npm run posters
```

`src/app/opengraph-image.jpg` is a composition of the same still and has to be redone by hand.

## Project requests

Requests from `/contact` arrive by email, sent through [Resend](https://resend.com). The email holds the whole message with its files attached (4 MB together, because Vercel takes at most 4.5 MB per request). Reply to it to answer the visitor. There is no admin page.

The page says thank you only once Resend has accepted the email. If that fails, the visitor is told right under the button and keeps what they wrote.

Spam protection: honeypot, minimum fill time, link limits and rate limits.

### Set up the email

1. Create a free Resend account with the address that should receive the requests, which is the one in `src/content/site.ts`. Without a domain of your own, Resend only delivers to the address of the account.
2. In Resend, create an API key with "Sending access".
3. In Vercel → the project → Environment Variables, add it as `RESEND_API_KEY`, type Secret, for Production.
4. Redeploy. New variables only reach new deployments.

Optional:

- `INQUIRY_FROM_EMAIL`: an address on a domain verified in Resend. With it, visitors get a confirmation email too.
- `INQUIRY_NOTIFY_EMAIL`: another address to receive the requests.

Locally, without a key, the emails are printed in the terminal.

### Keep a copy in a database (optional)

With Supabase connected, a request is stored first and emailed afterwards. Files go from the browser straight to a private bucket through signed URLs, up to 10 MB each, and the email links to them.

1. Apply `supabase/migrations/20261201000000_project_inquiries.sql` to your Supabase project.
2. Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `AUTH_SECRET` in Vercel, and redeploy.

Browse requests in the Supabase dashboard (Table Editor → `inquiries`; Storage → `inquiry-attachments`).

Supabase pauses free projects after about a week with little use. Requests are then still emailed, but not stored, and the visitor is asked to send any files by email.

## Deploy

Vercel builds the repository as it is. `NEXT_PUBLIC_SITE_URL` is the site's own address: canonical links, the sitemap and share images use it. Change it in Vercel when a domain is connected. Without it, `src/content/site.ts` falls back to the vercel.app address.
