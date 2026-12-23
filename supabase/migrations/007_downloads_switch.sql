-- One switch for downloads of paid content (Standard, Premium and stems bought alone):
-- off = buyers can still play everything in their library, but get no download buttons or Drive links.
-- Free pack songs and loops always stay downloadable. Custom-arena items (VSTs, plugins) are not affected.
alter table public.settings add column if not exists downloads_enabled boolean not null default true;
