-- Meta Pixel for ads: the ID is pasted in admin → Settings; empty = no pixel on the site.
alter table public.settings add column if not exists meta_pixel_id text not null default '' check (meta_pixel_id ~ '^[0-9]{0,20}$');
