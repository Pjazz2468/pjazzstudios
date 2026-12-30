-- Waitlist for the new pjazzstudios (a marketplace where musicians open their own stores).
-- Sign-ups go through /api/waitlist (server key); only admins can read the list.
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default '',
  email text not null unique,
  whatsapp text not null default '',
  role text not null check (role in ('sell', 'buy', 'both')),
  sells text[] not null default '{}',
  ready text check (ready is null or ready in ('1-10', '11-50', '50+')),
  country text not null default '',
  fee_answer text check (fee_answer is null or fee_answer in ('yes', 'maybe', 'no')),
  hire boolean not null default false,
  ref_code text not null unique,
  referred_by text
);
create index if not exists waitlist_referred_by on public.waitlist (referred_by);
alter table public.waitlist enable row level security;
create policy "admin read waitlist" on public.waitlist for select using ((select public.is_admin()));
create policy "admin delete waitlist" on public.waitlist for delete using ((select public.is_admin()));
grant select, delete on public.waitlist to authenticated;
