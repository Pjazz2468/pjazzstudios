# pjazzstudios

Gospel stems, loops and sounds by Pjazz. A static site on Vercel with a Supabase database, Paystack payments and an admin portal.

## What's on the site

| Page | What it does |
|---|---|
| `/` | Home: playlist hero, the first two rows of the catalogue, bundles (Free / Standard / Premium) with sale prices, checkout |
| `/stems` | The full stems catalogue with search (`/stems?q=smj` opens with a search filled in) |
| `/loops` | Drum and percussion loop packs, apart from the stems. Tap a pack to see every loop in it (`/loops#pack/<slug>` links straight to one pack) |
| `/song?s=<slug>` | One song: cover, key/tempo, lineup, notes, the YouTube or audio reference, and the **stem player** (sync'd tracks, mute/solo/volume, speed 50–150%, key ±12 semitones). Visitors hear previews; buyers hear the full stems. Anyone can open stems from their own phone and play them with the same controls. |
| `/custom` | The **Custom Arena**: pick individual items (VSTs, plugins, overtures, loops, stems, engines), each with its own price, or buy the whole arena. Also sells **installation help** (₦1,500 by default). |
| `/hire` | **Hire Pjazz**: a form for custom stems or tracks. Requests land in the admin portal, and the customer can also send them on WhatsApp. |
| `/library?t=<token>` | Each buyer's private **library**: downloads, booked installation help, and full stems for every song they own. The link is shown after payment and saved on their device. |
| `/admin` | The **admin portal** (only for emails on the admin list). |

## The admin portal (`/admin`)

Everything is managed here; no code changes needed.

- **Songs:** add or edit songs, paste a cover link or upload one, paste the YouTube link (start times like `?t=965` are kept), set key, BPM, time signature, lineup and notes. Two settings decide how a song is sold:
  - **Bundle**: Standard, Premium, Free pack, or **None (arena only)** for songs sold only on their own.
  - **Price on its own**: when set, the song is also sold alone in the Custom Arena at that price. Leave it empty to use the **Single-song price** from Bundles & sale (bundle songs only). Arena-only songs always need their own price.

  | You want | Bundle | Price on its own |
  |---|---|---|
  | In Standard, also sold alone | Standard | e.g. ₦1,500, or empty for the default |
  | In Premium, also sold alone | Premium | e.g. ₦2,500, or empty for the default |
  | Only in the arena | None (arena only) | e.g. ₦3,000 |
  | Only in bundles | Standard or Premium | empty, with no Single-song price set | Toggle **Live** to hide or show it. Reorder with the arrows.
  - **Stem tracks:** in a song, press **Add tracks** and pick one MP3 per track. For a multi-track song select all its files at once; name them `01 Keys.mp3`, `02 Bass.mp3` to set the order and names. Files go to **Cloudinary** as private files (under 100 MB each) when `CLOUDINARY_URL` is set, otherwise to the site's own storage (under 50 MB each). Visitors get an automatic low-bitrate preview; buyers stream and download the full tracks.
- **Loops (loop packs):** drum and percussion loop packs (Worship, Praise, Ariaria…), listed on `/loops` and never mixed into the stems. A pack has one name, cover, description and **Package**: Free pack loops are in every package, Standard loops in Standard and Premium, Premium loops in Premium only. Press **Add loops** in a pack and pick one audio file per loop, then type each loop's **BPM** and **time signature** beside its name (they save as you type). Loops are not sold alone in the arena. Optionally paste a **Drive link** (a folder or zip with the whole pack); only buyers see it, as **Download from Drive**. Buyers find their packs under **Your loop packs** in their library, with a download per loop, **Download all** and the Drive button.
- **Custom arena:** add items with a kind, price, cover, optional preview audio and the **download link** buyers receive.
- **Bundles & sale:** the **Single-song price** (what any bundle song costs on its own in the arena, unless it has its own price), turn the sale on or off, its name and end date, bundle prices and sale prices, what's included, each bundle's **download link** (including the Free Pack), the whole-arena price, the installation-help price and the preview length.
- **Quotes:** real buyer quotes (with the buyer's permission) for the "What buyers say" section above the bundles; it stays hidden until a quote is Live.
- **Orders:** every payment, with totals for all time and the last 7 days.
- **Requests:** Hire Pjazz requests, with WhatsApp and email buttons and a status (New → Contacted → Done).
- **Settings:** the **Downloads** switch (off = buyers of Standard, Premium and stems bought alone can only play them in their library and save them for stage; no download buttons or Drive links. Free pack songs and loops and custom-arena items stay downloadable), WhatsApp, email and TikTok shown on the site, and your password.

### First sign-in

1. Go to `/admin` → **First time? Create your password**, with `ogungbenrop@gmail.com` (the admin email).
2. Supabase emails you a confirmation link. Click it, then come back to `/admin` and sign in.
3. To add another admin, add their email to the `admins` table in Supabase.

Before this, set your site address in Supabase so the confirmation and reset links come back to your site: **Supabase dashboard → Authentication → URL Configuration → Site URL** = your Vercel address (e.g. `https://pjazzstudios.vercel.app`), and add `https://your-site/admin` under **Redirect URLs**.

## The app and Save for stage

Buyers can install the site as an app, with the pjazzstudios mark as its icon. The app opens straight to their library.

- **Android (Chrome):** the library and the payment page show an **Install** button.
- **iPhone/iPad:** the card shows the steps: Share, then **Add to Home Screen**. Apple doesn't allow a one-tap install button.

Each song in a library has a **Save for stage** button. It downloads that song's stems onto the phone. After that, the library and the song player open and play with no internet, with speed and key control still working. The screen stays awake while a song plays. A buyer can remove a saved song at any time to free space.

How it works: `manifest.webmanifest` describes the app, and the icons live in `assets/app/`. The service worker is `sw.js`. It keeps the site's pages so they open offline, and serves saved stems from the phone. The admin portal is never cached. If you change `sw.js` in a way that should force every phone to refresh its copy of the site, raise `VERSION` at the top of the file. Saved stems are kept through updates.

Limits on iPhone: Safari may clear saved songs from a phone that hasn't opened the app for a few weeks. Audio also pauses when the phone locks, so musicians should keep the screen on during a set.

### Stage mode (`/stage`)

Buyers reach stage mode from the card in their library or from the app's home-screen shortcut.

- **Set lists:** a buyer can make as many as they like and put their own songs in running order. The same song can appear in two sets in two different keys.
- **Saving for offline:** **Save whole set for stage** downloads every song that isn't on the phone yet.
- **Playing a set:** opens a full-screen view with:
  - the song title, key and speed in large type
  - big play, previous and next buttons
  - key and speed controls
  - a tile for each stem that mutes it with one tap
  - an "Up next" bar
- **Remembered settings:** changes made while playing are saved into the set for that song.
- **End of a song:** the next song is cued and highlighted, but never starts on its own.
- **Controls:**
  - Bluetooth page-turner pedals and keyboards work: Space plays and pauses, and the arrow keys or Page Up/Down change songs.
  - Headphone and lock-screen media buttons work too.

Set lists are stored only on the buyer's phone, in the browser's storage. They don't follow the buyer to a new phone, and clearing the browser's data removes them. The code is in `js/stage.js` and `js/stage-store.js`; the second file also holds the Save for stage logic the library uses.

### Inside the installed app

When the site is opened from the home screen or dock, it switches to an app layout. In a normal browser tab, on phone or laptop, it looks exactly like the website.

- **Detection:** `js/app-shell.js` sets `.is-app` on the page. It does this when the browser reports an installed app, or when the page is opened through the app's start link (`?source=app`, which the manifest uses).
- **Phones:**
  - Bottom tabs on every page: **Library**, **Stage** and **Shop**. Shop opens the normal site, with the tabs still there to get back.
  - The library and stage pages drop the website header and footer.
- **Laptops:**
  - The library and stage pages get a sidebar with Library, Stage mode, the buyer's set lists, Shop stems and WhatsApp help.
  - Shop pages get a "My library" button in the corner.
- **The app library (`js/library-app.js`, `css/library-app.css`):**
  - a greeting and an account sheet (copy private link, shop, WhatsApp)
  - search, and filters for All, Saved for stage and Downloads
  - a card for the next set list
  - a song screen with Play stems, Save for stage, Add to a set list, and every track's download
- **Practice:** "Play stems" opens stage mode's big player for that one song (`/stage#song/<slug>`). The key, speed and mutes chosen there are remembered for that song.

### Two devices per library link

Each buyer's library link opens on at most **two devices**, so a link passed around can't become free stems for everyone.

- **How it works:** the library remembers which devices opened it (`library_devices` table, `lib/devices.js`). Safari and the installed app on the same iPhone count as one device.
- **A third device** sees "This library is already open on 2 devices", the two devices, and what to do.
- **Switching phones:** on a device that already has access, the buyer opens **Devices** (at the bottom of the library, or under the account button in the app) and removes the old one.
- **Lost phone:** in the admin portal, **Orders** shows how many devices each buyer uses. **Reset devices** lets their next two devices in.

### Sharing set lists with the band

In a set list, **Share with the band** sends a link (by the phone's share menu, or copied). The link holds only the plan: the set's name, song order, keys, speeds and muted stems, plus the sharer's first name. It holds no audio and no library link.

When a bandmate opens it:

- **Songs they own:** they play from the bandmate's own library, in the leader's key and speed.
- **Songs they don't own:** they're listed with their price and a **Get the missing songs** button. That button opens the Custom Arena with those songs already picked.
- **Saving:** **Save to my set lists** keeps a copy. If the leader shares an updated set, the same link becomes **Update my copy**.
- **Someone with no library:** they only see the plan and the buy button. No stem files are ever requested.

## Payments that don't come back, and lost library links

- **Paystack webhook:** in Paystack → Settings → API Keys & Webhooks, set the **Live Webhook URL** to `https://pjazzstudios.vercel.app/api/paystack` and save. Paystack then tells the site about every successful payment, so an order is confirmed even if the buyer closed the page before coming back. Requests are checked against Paystack's signature, and the payment is re-checked with Paystack before anything unlocks.
- **Find my library:** `/library` without a link shows a form: the buyer enters their email and the payment reference from their Paystack receipt (starts with `pjz_`) and is taken to their library. An order that was never confirmed is checked with Paystack first.
- **Check payment (admin → Orders → Unfinished):** asks Paystack whether an unfinished order was paid, and confirms it if so.

## Visitors and ads

- **Visitor numbers:** every public page loads Vercel Web Analytics. Turn it on once in Vercel → the project → **Analytics** → Enable; visits, top pages, countries, devices and where visitors came from then show there.
- **Meta Pixel:** paste the Pixel ID from Meta Events Manager into admin → **Settings** → Meta Pixel ID. The site then sends PageView on every page, ViewContent on song and loop-pack pages, InitiateCheckout when a checkout window opens, Lead when someone gets the pack free, and Purchase (with the amount in naira, once per payment) on the payment success page. Leave it empty for no pixel.

## How a sale works

1. The buyer picks a bundle, custom-arena items, or installation help, and enters their email. The **Almost Free Pack** (id `free`) works two ways: at **₦0** it skips payment (`/api/free` records it and sends the visitor to their library); at any price it goes through Paystack like the other bundles. In admin → Bundles & sale, the **Starter pack** card has a **Free / ₦299** switch: it changes the price and the pack's name, summary and what's-included list (each mode keeps its own wording), and the landing page link follows (“Get the free pack” / “Get the almost free pack”). Everyone who already has the pack keeps it.
   Before paying, the checkout window shows **what's inside** the bundle: song and loop counts, covers to swipe through with tap-to-hear previews, a full searchable list, and how much more the next bundle up adds. It reads the catalogue, so it updates when you change songs, loops or packages in admin.
2. `/api/checkout` prices the order **on the server from the database**, saves it as pending and opens Paystack's checkout page.
3. Paystack sends them back to `/success`. `/api/verify` asks Paystack whether the payment went through and checks the amount against the saved order. Only then does it mark the order paid and hand back the buyer's library link.
4. `/api/library` shows only what that buyer paid for: every track of every song they own, with a play link and a **download link that expires after 6 hours** (a fresh one is made each time they open their library), plus any download links you set for bundles or custom items.

### Where the audio lives

- **Cloudinary** (when `CLOUDINARY_URL` is set): stems are stored as *authenticated* (private) files. Previews are cut by Cloudinary (first N seconds at 64 kbps). Full files only open through signed links the server hands to buyers; unsigned or guessed links are refused.
- **Site storage** (fallback): Supabase Storage, private `stems` bucket plus a public `previews` bucket.
- Each track remembers where it was uploaded, so both can be mixed. **Admin → Settings → Audio storage** shows which one new uploads use, with a *Check connection* button.
- Cloudinary's free plan is about 25 credits a month (1 credit ≈ 1 GB stored or delivered). Switching to another account or back to site storage only changes where *new* uploads go; existing tracks must be moved before the old account is closed.

Download links, orders, customers and requests can't be read from the browser: row level security only lets visitors read the published catalogue.

## Go live on Vercel

1. Import this GitHub repo at vercel.com/new. Leave the build settings as they are.
2. In **Project → Settings → Environment Variables**, add (see `.env.example`):
   - `PAYSTACK_SECRET_KEY`: from the Paystack dashboard, under Settings → API Keys & Webhooks. Start with `sk_test_…` and do a test purchase, then switch to `sk_live_…`.
   - `SUPABASE_URL`: `https://loomjymonmulrxueaqkk.supabase.co`
   - `SUPABASE_SECRET_KEY`: from Supabase, under Project Settings → API Keys → Secret keys.
   - `CLOUDINARY_URL`: from the Cloudinary console, under Settings → API Keys (the "API environment variable", which starts with `cloudinary://`).
3. Redeploy, then add your domain under **Settings → Domains**.
4. In `/admin`, paste each bundle's download link, then the custom items' links.

## Links for your ads

- `/?buy=premium`, `/?buy=standard`, `/?buy=free` open that bundle's checkout straight away
- `/stems` opens the full catalogue; `/song?s=ariaria` opens a song (use the song's slug)
- `/custom` opens the Custom Arena; `/custom?help=install` opens installation help
- `/hire` opens the Hire Pjazz form

## Project layout

- `index.html`, `song.html`, `custom.html`, `hire.html`, `library.html`, `success.html`, `admin.html`: pages
- `js/data.js`: loads the catalogue from Supabase (falls back to the `data/*.json` snapshot if the database can't be reached)
- `js/player.js`: the stem player engine; `js/vendor/`: SoundTouch (key/tempo, MPL-2.0) and supabase-js
- `api/`: Vercel functions (checkout, verify, free, library, request); `lib/`: shared server code
- `supabase/migrations/001_store.sql`: database tables, security rules and storage buckets; `supabase/seed.sql`: the first catalogue
- `assets/brand/`: wordmark and mark (`build-wordmark.mjs` regenerates them); `assets/cloth/`: adire motif tiles (`build-cloth.mjs`)

## Local development

```bash
npm install
npx vercel dev
```

Pricing rule tests: `npm test`.

## Hire jobs: payment and delivery

After a hire request is agreed on WhatsApp, open **admin → Requests → Payment and delivery** on that request:

1. Enter what you're making, the agreed price and the ready-by date. Leave **Let the client choose** ticked to offer a 50% deposit, then **Save and create payment link**.
2. Send the link with **Send payment link on WhatsApp**. The client pays on `/pay?j=…`: in full, or half now and the rest later.
3. When the work is done, upload the files (or paste a Drive link) and press **Mark as delivered**. **Tell them it's ready** or **Remind them of the balance** opens WhatsApp with the message written.

The client sees the job under **Your custom work** in their library. Files unlock once the job is delivered and fully paid; they are never affected by the Downloads switch. Payments are hire orders (`orders.kind = 'hire'`); `requests.paid_amount` is recounted from paid orders each time one is confirmed (`lib/hire.js`). Migration: `supabase/migrations/011_hire_jobs.sql`.

## International prices (Flutterwave)

Nigerian visitors see naira and pay with Paystack. Visitors elsewhere see $, £ or € (UK: £, eurozone: €, everywhere else: $, from Vercel's `x-vercel-ip-country` via `/api/geo`) and pay with Flutterwave. Anyone can switch currency from the footer of the shop pages (and above the hero prices when abroad).

- Prices are set in **admin → Bundles & sale → Prices around the world**: each bundle (and its sale price) plus three defaults per currency (single song, install help, arena item). Songs and arena items can carry their own foreign price in their editors. A currency is shown only once every box it needs is filled; until then those visitors see naira.
- Hire jobs pick their currency next to the agreed price.
- The server decides every amount (`lib/store.js` `quote`, rules in `lib/fx.js`); `js/data.js` mirrors them for display.
- Payments: `lib/flutterwave.js` (start and look up), `lib/payments.js` (confirms either provider, checks currency and amount), webhook `api/flutterwave.js`. Orders record `currency` and `provider`.

Environment variables (Vercel → Settings → Environment Variables): `FLUTTERWAVE_SECRET_KEY` and `FLUTTERWAVE_WEBHOOK_HASH` (the secret hash you type in Flutterwave → Settings → Webhooks). Webhook URL: `https://pjazzstudios.vercel.app/api/flutterwave`. Migration: `supabase/migrations/012_intl_prices.sql`.

## Seller waitlist (/sell)

Validation for the planned marketplace (musicians open their own stores; one-time fee, commission per sale). Nothing is built yet beyond the waitlist.

- `/sell` (`sell.html`, `js/sell.js`, `css/sell.css`): pitch, sign-up form (sell / buy / both, what they'd sell, how many are ready, "would you pay ₦3,000 to open your store?", hire jobs, country), then the person's place and personal invite link.
- `api/waitlist.js`: saves sign-ups (server key only; the table is admin-read-only), returns places. Each friend who joins through a link moves that person up 3 places. The public total is hidden until 50.
- Admin → **Waitlist**: totals, goal bar (600 to 1,000), fee answers, what they'd sell, countries, top inviters, latest sign-ups, spreadsheet export, remove spam.
- A line on the home page and a footer link on the shop pages point to `/sell`. Migration: `supabase/migrations/013_waitlist.sql`.
