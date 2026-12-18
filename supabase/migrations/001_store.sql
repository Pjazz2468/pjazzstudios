-- pjazzstudios store schema
-- Public pages read published catalogue rows with the publishable key.
-- Only signed-in admins (listed in public.admins) can write.
-- Download links, orders, customers and requests are never readable by visitors;
-- the Vercel functions reach them with the secret key.

create extension if not exists pgcrypto;

-- who may use /admin
create table public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
-- (sign-in itself requires a confirmed email, so a listed address must have been verified)

-- one row of site-wide settings
create table public.settings (
  id boolean primary key default true check (id),
  sale_active boolean not null default true,
  sale_name text not null default 'Christmas Sale',
  sale_ends_at timestamptz,
  whatsapp text not null default '',
  email text not null default '',
  tiktok text not null default '',
  install_price integer not null default 1500 check (install_price >= 0),
  custom_all_price integer check (custom_all_price is null or custom_all_price >= 0),
  preview_seconds integer not null default 45 check (preview_seconds between 10 and 120),
  updated_at timestamptz not null default now()
);

create table public.bundles (
  id text primary key check (id in ('free', 'standard', 'premium')),
  name text not null,
  summary text not null default '',
  price integer not null default 0 check (price >= 0),
  sale_price integer check (sale_price is null or sale_price >= 0),
  includes text[] not null default '{}',
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

-- songs (stem packs). tier decides which bundle carries the song;
-- 'custom' songs are sold one by one in the custom arena at their own price.
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  artist text not null default '',
  cover text not null default '',
  cover_trim boolean not null default false,
  youtube_id text not null default '',
  youtube_start integer not null default 0,
  reference_audio text not null default '',
  song_key text not null default '',
  bpm integer,
  time_signature text not null default '',
  lineup text[] not null default '{}',
  notes text not null default '',
  tier text not null default 'standard' check (tier in ('free', 'standard', 'premium', 'custom')),
  price integer check (price is null or price >= 0),
  published boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- individual stem tracks: full file in the private 'stems' bucket, a short preview in the public 'previews' bucket
create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id) on delete cascade,
  name text not null,
  sort integer not null default 0,
  file_path text not null default '',
  preview_path text not null default '',
  created_at timestamptz not null default now()
);
create index tracks_song_idx on public.tracks(song_id, sort);

-- custom arena items (VSTs, plugins, overtures, special loops and stems, engines...)
create table public.items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null default 'other' check (category in ('vst', 'plugin', 'overture', 'loops', 'stems', 'engine', 'other')),
  description text not null default '',
  cover text not null default '',
  preview_url text not null default '',
  price integer not null default 0 check (price >= 0),
  song_id uuid references public.songs(id) on delete set null,
  published boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index items_song_idx on public.items(song_id);

-- private download links, revealed only after a verified payment
create table public.deliverables (
  kind text not null check (kind in ('bundle', 'song', 'item')),
  ref text not null,
  download_url text not null default '',
  updated_at timestamptz not null default now(),
  primary key (kind, ref)
);

create table public.customers (
  email text primary key,
  name text not null default '',
  phone text not null default '',
  library_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null check (kind in ('bundle', 'custom', 'install')),
  email text not null,
  name text not null default '',
  phone text not null default '',
  lines jsonb not null default '[]',
  amount integer not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_email_idx on public.orders(email, status);

-- "Hire me" requests and other contact
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('stem', 'track')),
  name text not null,
  email text not null default '',
  whatsapp text not null default '',
  song text not null default '',
  reference_link text not null default '',
  song_key text not null default '',
  tempo text not null default '',
  deadline text not null default '',
  budget text not null default '',
  details text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'done')),
  created_at timestamptz not null default now()
);

-- keep updated_at honest
create or replace function public.touch() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger t_settings before update on public.settings for each row execute function public.touch();
create trigger t_bundles before update on public.bundles for each row execute function public.touch();
create trigger t_songs before update on public.songs for each row execute function public.touch();
create trigger t_items before update on public.items for each row execute function public.touch();
create trigger t_deliverables before update on public.deliverables for each row execute function public.touch();

-- row level security
alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.bundles enable row level security;
alter table public.songs enable row level security;
alter table public.tracks enable row level security;
alter table public.items enable row level security;
alter table public.deliverables enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.requests enable row level security;

-- visitors: read the catalogue only
create policy "public read settings" on public.settings for select using (true);
create policy "public read bundles" on public.bundles for select using (true);
create policy "public read songs" on public.songs for select using (published or (select public.is_admin()));
create policy "public read items" on public.items for select using (published or (select public.is_admin()));
create policy "public read tracks" on public.tracks for select using (
  exists (select 1 from public.songs s where s.id = song_id and (s.published or (select public.is_admin())))
);

-- admins: everything
create policy "admin read admins" on public.admins for select using ((select public.is_admin()));
create policy "admin insert settings" on public.settings for insert with check ((select public.is_admin()));
create policy "admin update settings" on public.settings for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin insert bundles" on public.bundles for insert with check ((select public.is_admin()));
create policy "admin update bundles" on public.bundles for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin insert songs" on public.songs for insert with check ((select public.is_admin()));
create policy "admin update songs" on public.songs for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete songs" on public.songs for delete using ((select public.is_admin()));
create policy "admin insert tracks" on public.tracks for insert with check ((select public.is_admin()));
create policy "admin update tracks" on public.tracks for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete tracks" on public.tracks for delete using ((select public.is_admin()));
create policy "admin insert items" on public.items for insert with check ((select public.is_admin()));
create policy "admin update items" on public.items for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete items" on public.items for delete using ((select public.is_admin()));
create policy "admin all deliverables" on public.deliverables for all using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin read customers" on public.customers for select using ((select public.is_admin()));
create policy "admin all orders" on public.orders for all using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin all requests" on public.requests for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- the tracks table must not expose private file paths to visitors
revoke select on public.tracks from anon;
grant select (id, song_id, name, sort, preview_path) on public.tracks to anon;
revoke all on public.deliverables, public.customers, public.orders, public.requests, public.admins from anon;

-- storage: public previews, private full stems; admins upload
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('previews', 'previews', true, 10485760, array['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/webm']),
  ('stems', 'stems', false, 52428800, array['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/webm']),
  ('media', 'media', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'audio/mpeg', 'audio/mp4'])
on conflict (id) do nothing;

create policy "pjz admin insert objects" on storage.objects for insert to authenticated with check (bucket_id in ('previews', 'stems', 'media') and (select public.is_admin()));
create policy "pjz admin update objects" on storage.objects for update to authenticated using (bucket_id in ('previews', 'stems', 'media') and (select public.is_admin()));
create policy "pjz admin delete objects" on storage.objects for delete to authenticated using (bucket_id in ('previews', 'stems', 'media') and (select public.is_admin()));
create policy "pjz admin read objects" on storage.objects for select to authenticated using (bucket_id in ('previews', 'stems', 'media') and (select public.is_admin()));
