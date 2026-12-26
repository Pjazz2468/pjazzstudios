-- Hire jobs: after a hire request is agreed on WhatsApp, Pjazz sets a price; the client pays on the site
-- (in full, or a 50% deposit and the balance later) and gets the delivered files in their library.
alter table public.orders drop constraint if exists orders_kind_check;
alter table public.orders add constraint orders_kind_check check (kind in ('bundle', 'custom', 'install', 'hire'));

alter table public.requests
  add column if not exists job_title text not null default '',
  add column if not exists job_desc text not null default '',
  add column if not exists due_text text not null default '',
  add column if not exists price integer check (price is null or price >= 100),
  add column if not exists allow_deposit boolean not null default true,
  add column if not exists pay_token text unique,
  add column if not exists paid_amount integer not null default 0,
  add column if not exists pay_plan text check (pay_plan is null or pay_plan in ('full', 'deposit')),
  add column if not exists buyer_email text,
  add column if not exists delivered_at timestamptz,
  add column if not exists drive_link text not null default '';

-- the finished files of a hire job (private; served to the paying client through /api/library)
create table if not exists public.hire_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  name text not null default 'File',
  sort integer not null default 0,
  file_path text not null,
  storage text not null default 'cloudinary' check (storage in ('cloudinary', 'supabase')),
  bytes bigint,
  created_at timestamptz not null default now()
);
alter table public.hire_files enable row level security;
create policy "admin all hire files" on public.hire_files for all using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.hire_files to authenticated;
