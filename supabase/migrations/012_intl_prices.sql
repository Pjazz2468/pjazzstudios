-- International prices: visitors outside Nigeria see $, £ or € prices that Pjazz sets in admin and pay
-- with Flutterwave; Nigerian visitors keep naira and Paystack.
-- intl shapes:  bundles.intl  {"USD": {"price": 45, "sale": 9}, "GBP": {...}, "EUR": {...}}
--               settings.intl {"USD": {"song": 2, "install": 5, "item": 3}, ...}
--               songs.intl / items.intl (optional per-item override) {"USD": 3, "GBP": 2}
alter table public.bundles add column if not exists intl jsonb not null default '{}'::jsonb;
alter table public.settings add column if not exists intl jsonb not null default '{}'::jsonb;
alter table public.songs add column if not exists intl jsonb not null default '{}'::jsonb;
alter table public.items add column if not exists intl jsonb not null default '{}'::jsonb;

-- orders can now be in another currency, with decimals ($4.99), paid through Paystack or Flutterwave
alter table public.orders alter column amount type numeric(12,2);
alter table public.orders
  add column if not exists currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP', 'EUR')),
  add column if not exists provider text not null default 'paystack' check (provider in ('paystack', 'flutterwave'));

-- hire jobs can be priced in another currency too
alter table public.requests drop constraint if exists requests_price_check;
alter table public.requests alter column price type numeric(12,2), alter column paid_amount type numeric(12,2);
alter table public.requests add constraint requests_price_check check (price is null or price > 0);
alter table public.requests add column if not exists currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP', 'EUR'));
