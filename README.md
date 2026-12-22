# Nikolaos Chantziaras

Developer portfolio: case studies first, a short personal part, and a geared machine at the centre that is generated in code.

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Three.js. Hosted on Vercel; project requests are stored in Supabase.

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
3. With a `caseStudy` it gets a page, a sitemap entry and links. Without one it is only listed.

New projects appear in the "Also" list on the homepage. To give one a large block, add its slug to `FEATURED` in `src/components/home/selected-work.tsx` along with a layout.

Leave a field out rather than guess: empty fields don't render.

## The mechanism

`src/components/mechanism/`

| File | What it does |
| --- | --- |
| `gears.ts` | Tooth profiles and motion. Plain maths, no rendering |
| `build.ts` | Makes every part, material and texture in code |
| `scene.ts` | Camera, lights, easing, rendering |
| `stage.tsx` | Places it on the page and connects it to the scroll |
| `parts.ts` | The six parts and the poses |

- The page is served with still images. Three.js loads after the page is idle, builds the object in small steps, and the canvas fades in exactly over the still.
- The stills stay when the visitor prefers reduced motion, saves data, or has no (or only software) WebGL.
- Rendering stops when nothing moves or the object is off screen, and the resolution drops if the device can't keep up.
- The object is framed by the squares marked `data-stage`. To move or resize it, change `.stage-hero` / `.stage-apart` in `globals.css`.

After changing the object, its lights or a pose, photograph it again (needs Chrome and a running dev server):

```bash
npm run posters
```

`src/app/opengraph-image.jpg` is a composition of the same still and has to be redone by hand.

## Project requests

Requests from `/contact` are stored in Supabase (Postgres, plus a private bucket for attachments, uploaded from the browser through signed URLs). Two emails follow through Resend: a notification to you with download links, and a receipt to the visitor. Spam protection: honeypot, minimum fill time, link limits and database-backed rate limits.

There is no admin page. Reply from the notification email; browse requests in the Supabase dashboard (Table Editor → `inquiries`; Storage → `inquiry-attachments`).

Setup:

1. Apply `supabase/migrations/20261201000000_project_inquiries.sql` to your Supabase project.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Add the same variables in Vercel → Project → Settings → Environment Variables.

## Deploy

Vercel builds the repository as it is. Set `NEXT_PUBLIC_SITE_URL` to the real domain: canonical links, the sitemap and share images use it.
