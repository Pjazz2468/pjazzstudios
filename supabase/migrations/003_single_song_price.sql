-- Songs can be sold on their own in the custom arena.
-- songs.price = that song's own price; when empty, bundle songs use settings.default_song_price.
-- songs.tier = 'custom' means the song is in no bundle (arena only) and must have its own price.
alter table public.settings
  add column default_song_price integer check (default_song_price is null or default_song_price >= 0);
