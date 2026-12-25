-- Buyer quotes for the "What buyers say" section on the home page.
-- Only real quotes, added in admin with the buyer's permission; hidden until marked live.
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  role text not null default '' check (char_length(role) <= 120),
  quote text not null check (char_length(quote) between 1 and 400),
  rating smallint check (rating is null or rating between 1 and 5),
  published boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
create policy "public read testimonials" on public.testimonials for select using (published or (select public.is_admin()));
create policy "admin insert testimonials" on public.testimonials for insert with check ((select public.is_admin()));
create policy "admin update testimonials" on public.testimonials for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete testimonials" on public.testimonials for delete using ((select public.is_admin()));
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
