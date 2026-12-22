-- Loop packs: a loop entry (songs.kind = 'loop') is a pack with one cover, description and package;
-- each of its audio files is one loop with its own name, tempo and time signature.
alter table public.tracks add column if not exists bpm integer check (bpm is null or (bpm between 20 and 300));
alter table public.tracks add column if not exists time_signature text not null default '';
-- carry each pack's tempo and time signature down to the loops already in it
update public.tracks t set bpm = coalesce(t.bpm, s.bpm), time_signature = case when t.time_signature = '' then s.time_signature else t.time_signature end
from public.songs s where s.id = t.song_id and s.kind = 'loop';
-- tracks uses column grants: visitors may read a loop's tempo and time signature, admins may also edit them
grant select (bpm, time_signature) on public.tracks to anon, authenticated;
grant update (bpm, time_signature) on public.tracks to authenticated;
