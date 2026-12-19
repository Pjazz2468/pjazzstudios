-- Where each track's audio lives: the site's own storage (Supabase) or Cloudinary.
-- Cloudinary tracks keep their public id + format in file_path and a ready-made,
-- signed preview URL in preview_path.
alter table public.tracks
  add column storage text not null default 'supabase' check (storage in ('supabase', 'cloudinary')),
  add column bytes bigint,
  add column duration real;
grant select (storage) on public.tracks to anon;
