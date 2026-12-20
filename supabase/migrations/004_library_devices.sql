-- Each library link works on at most two devices.
-- A device is a random id kept on the phone or computer (device_key). Safari and the installed app
-- on the same iPhone keep separate storage, so a second key with the same rough device signature
-- and the other kind (browser vs app) is folded into the same device (alt_key) instead of using a slot.
-- Only the server (secret key) and admins can read or clear this table.

create table public.library_devices (
  id uuid primary key default gen_random_uuid(),
  email text not null references public.customers(email) on delete cascade on update cascade,
  device_key text not null,
  alt_key text,
  kind text not null default 'browser' check (kind in ('browser', 'app')),
  signature text not null default '',
  label text not null default '',
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (email, device_key)
);
create index library_devices_email on public.library_devices (email);

alter table public.library_devices enable row level security;
revoke all on public.library_devices from anon;
create policy "admin read devices" on public.library_devices for select using ((select public.is_admin()));
create policy "admin reset devices" on public.library_devices for delete using ((select public.is_admin()));
