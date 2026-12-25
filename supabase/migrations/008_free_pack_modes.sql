-- The starter pack (bundles.id = 'free') switches between two modes from admin:
--   free mode: price 0, email only  ·  paid mode: paid_price through Paystack (the "Almost Free Pack")
-- Each mode keeps its own name, summary and what's-included list; the live name/summary/includes/price
-- columns hold whichever mode is on, so the rest of the site reads them as before.
alter table public.bundles add column if not exists paid_price integer check (paid_price is null or paid_price > 0);
alter table public.bundles add column if not exists free_name text, add column if not exists free_summary text, add column if not exists free_includes text[];
alter table public.bundles add column if not exists paid_name text, add column if not exists paid_summary text, add column if not exists paid_includes text[];
update public.bundles set
  paid_price = coalesce(paid_price, nullif(price, 0), 299),
  paid_name = coalesce(paid_name, case when price > 0 then name else 'Almost Free Pack' end),
  paid_summary = coalesce(paid_summary, case when price > 0 then summary else 'A taste of the sound: starter songs and loop packs for just ₦299.' end),
  paid_includes = coalesce(paid_includes, case when price > 0 then includes else array['Selected gospel loops', 'Starter sounds to try in your DAW', 'Yours instantly after payment'] end),
  free_name = coalesce(free_name, case when price = 0 then name else 'Free Pack' end),
  free_summary = coalesce(free_summary, case when price = 0 then summary else 'A taste of the sound. Loops and starter material, free with your email.' end),
  free_includes = coalesce(free_includes, case when price = 0 then includes else array['Selected gospel loops', 'Starter sounds to try in your DAW', 'Sent instantly, no payment'] end)
where id = 'free';
