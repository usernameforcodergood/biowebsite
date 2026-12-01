-- Project inquiries submitted from /developer.
--
-- There is no admin UI: each request is emailed to the owner (with download
-- links for attachments), and requests can be browsed and edited in the
-- Supabase dashboard (Table Editor → inquiries; Storage → inquiry-attachments).
-- `status`, `notes`, `estimated_cost` and `proposed_price` are there for that.
--
-- Security model: only the website's server talks to these tables, using the
-- project's secret key. Row level security is enabled with NO policies and
-- all privileges are revoked from the public roles, so the publishable/anon
-- keys can neither read nor write anything here. Attachments live in a
-- private bucket and are only reachable through short-lived signed URLs.

-- ── Inquiries ──────────────────────────────────────────────────────────────

create type public.inquiry_status as enum (
  'new',
  'reviewing',
  'proposal_sent',
  'accepted',
  'rejected',
  'completed'
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  -- Human-friendly code shown to the visitor and in emails, e.g. NC-7K2Q9D.
  reference text not null unique check (reference ~ '^NC-[0-9A-Z]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Set once every attachment has been uploaded (or immediately when there
  -- are none). Null means the visitor left before the upload finished.
  submitted_at timestamptz,
  status public.inquiry_status not null default 'new',

  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  company text check (char_length(company) <= 160),

  needs text[] not null check (
    cardinality(needs) between 1 and 11
    and needs <@ array['website', 'ecommerce', 'ai', 'automation', 'webapp', 'custom',
                       'dashboard', 'booking', 'api', 'design', 'other']
  ),

  project_title text check (char_length(project_title) <= 160),
  description text not null check (char_length(description) between 20 and 8000),
  problem text check (char_length(problem) <= 4000),
  reference_links text check (char_length(reference_links) <= 2000),

  budget text check (budget in ('under-300', '300-600', '600-1000', '1000-2500', '2500-plus', 'not-sure')),
  timeline text check (timeline in ('asap', 'within-month', '2-3-months', 'flexible')),

  -- Private figures in euros, filled in by hand.
  estimated_cost numeric(10, 2) check (estimated_cost >= 0),
  proposed_price numeric(10, 2) check (proposed_price >= 0),

  owner_notified_at timestamptz,
  ack_sent_at timestamptz,
  email_error text,

  -- Keyed hash of the client IP (never the IP itself), for abuse checks.
  ip_hash text,
  user_agent text check (char_length(user_agent) <= 400),

  -- Private, edited by hand in the dashboard.
  notes text
);

create index inquiries_created_at_idx on public.inquiries (created_at desc);
create index inquiries_status_idx on public.inquiries (status);

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger inquiries_touch_updated_at
before update on public.inquiries
for each row execute function public.touch_updated_at();

-- ── Attachments ────────────────────────────────────────────────────────────

create table public.inquiry_attachments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 200),
  content_type text not null check (char_length(content_type) <= 120),
  size_bytes bigint not null check (size_bytes between 1 and 10485760),
  -- Set after the server has confirmed the object exists in storage.
  uploaded_at timestamptz,
  created_at timestamptz not null default now()
);

create index inquiry_attachments_inquiry_idx on public.inquiry_attachments (inquiry_id);

-- ── Rate limiting (form submissions) ──────────────

create table public.rate_limit_events (
  id bigint generated always as identity primary key,
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);

create index rate_limit_events_key_idx on public.rate_limit_events (bucket, key_hash, created_at desc);
create index rate_limit_events_bucket_idx on public.rate_limit_events (bucket, created_at desc);

-- ── Lock everything down for the public API roles ──────────────────────────

alter table public.inquiries enable row level security;
alter table public.inquiry_attachments enable row level security;
alter table public.rate_limit_events enable row level security;

revoke all on public.inquiries, public.inquiry_attachments, public.rate_limit_events
  from anon, authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;

-- ── Private storage bucket for attachments ─────────────────────────────────
-- No storage policies are created: uploads happen only through signed upload
-- URLs issued by the server, and downloads only through signed URLs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'inquiry-attachments',
  'inquiry-attachments',
  false,
  10485760,
  array[
    'application/pdf',
    'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/heic', 'image/heif',
    'text/plain', 'text/markdown', 'text/csv',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.oasis.opendocument.text',
    'application/vnd.oasis.opendocument.spreadsheet',
    'application/zip'
  ]
)
on conflict (id) do nothing;
