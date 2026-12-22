# Nikolaos Chantziaras

Developer portfolio and project requests, with a small bio on the side (CV, About, Beyond).

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Motion, Lenis and Lucide.

## Develop

```bash
npm install
npm run dev
```

## Editing content

All copy and data live in `src/content/` and never inside components:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, statement, email, social links |
| `workshop.ts` | The homepage: hero, services, process, short bio, request copy |
| `home.ts` | Bio facts, Currently, archive strip |
| `projects.ts` | Project frames and case studies |
| `photos.ts` | Photo library with alt text, location and credit |

Any string starting with `TODO:` is a placeholder. It renders as a visibly marked draft until the real content is filled in.

Images go in `public/images/{portraits,projects,outdoors,photography}`, videos in `public/videos`.

## Two modes: CV and Developer

The site has two sides, switched from the pill in the header:

| Route | Mode | Look |
| --- | --- | --- |
| `/cv` | CV — education, experience, skills, certifications, languages, activities, contact | Paper, editorial |
| `/` | Developer (homepage) — projects, services, toolbox, experiments, process, project request form | Night, experimental |

`/developer` and `/workshop` redirect to `/`. On shared pages (About, Work, Notes…) the last chosen mode is kept (localStorage), and `<html data-mode>` is set before first paint so the navigation never flickers (`src/lib/mode.ts`). Switching modes plays a directional wipe (View Transitions, `globals.css`).

- CV copy comes from `src/content/biography.ts`. To offer a real PDF, put it in `public/` and set `cvPdf` in `src/content/site.ts`; until then the button prints the page to PDF.
- Developer copy lives in `src/content/workshop.ts`. Add a project slug to `workshopProjects` to feature it under Selected work.

## Project requests

Requests from `/#request` are stored in Supabase (Postgres, plus a private storage bucket for attachments, uploaded straight from the browser through signed URLs) and trigger two emails through Resend: a notification to you — with every detail and 30-day download links for the files — and an acknowledgment to the visitor. Spam protection: honeypot, minimum fill time, link limits and database-backed rate limits.

There is no admin page. Reply straight from the notification email; browse or edit requests in the Supabase dashboard (Table Editor → `inquiries`, where `status`, `notes`, `estimated_cost` and `proposed_price` are yours to fill in; Storage → `inquiry-attachments`).

Setup:

1. Apply `supabase/migrations/20261201000000_project_inquiries.sql` to your Supabase project.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Add the same variables in Vercel → Project → Settings → Environment Variables.
