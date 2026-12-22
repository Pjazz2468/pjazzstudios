-- Loops live in the same table as songs (same audio, packages, library and checkout),
-- but are listed on their own /loops page. A loop has no key, artist or reference.
alter table public.songs add column if not exists kind text not null default 'stem';
alter table public.songs drop constraint if exists songs_kind_check;
alter table public.songs add constraint songs_kind_check check (kind in ('stem', 'loop'));
-- loops are sold through the Free, Standard and Premium packages only
alter table public.songs drop constraint if exists songs_loop_tier_check;
alter table public.songs add constraint songs_loop_tier_check check (kind = 'stem' or tier in ('free', 'standard', 'premium'));
