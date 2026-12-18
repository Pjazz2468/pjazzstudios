# pjazzstudios

Gospel stems, loops and sounds by Pjazz. A static site with three small Vercel functions that take payments through Paystack.

## How a sale works

1. A buyer taps **Standard** or **Premium** and enters their email.
2. `/api/checkout` creates a Paystack transaction **at the price on the server** (taken from `data/bundles.json`) and sends the buyer to Paystack's secure checkout page.
3. Paystack sends them back to `/success`. `/api/verify` asks Paystack whether the payment really went through and checks that the amount matches a bundle price. Only then does it reveal that bundle's download link.
4. The **Free Pack** asks only for an email. `/api/free` returns the free link and, if you set a webhook, records the signup.

Download links and your Paystack secret key live only in Vercel environment variables. They never reach the browser until a payment is verified.

## Go live on Vercel

1. Import this GitHub repo at vercel.com/new. No build settings are needed.
2. In **Project → Settings → Environment Variables**, add the variables listed in `.env.example`:
   - `PAYSTACK_SECRET_KEY`: from the Paystack dashboard, **Settings → API Keys & Webhooks**. Start with the `sk_test_…` key and buy something with a Paystack test card. Switch to `sk_live_…` when you're ready.
   - `DOWNLOAD_URL_FREE`, `DOWNLOAD_URL_STANDARD`, `DOWNLOAD_URL_PREMIUM`: share links to each bundle's zip or folder (Google Drive "Anyone with the link", Dropbox, Mega…).
   - `FREE_SIGNUP_WEBHOOK_URL` (optional): somewhere to collect free-pack emails, such as a Google Sheets Apps Script or a Zapier webhook. Without it, signups still appear in the Vercel function logs.
3. Redeploy, then add your domain under **Settings → Domains**.

## Links for your ads

- `https://yourdomain.com/?buy=premium` opens the Premium checkout immediately
- `https://yourdomain.com/?buy=standard`
- `https://yourdomain.com/?buy=free`
- `https://yourdomain.com/#bundles` jumps to the bundle comparison

## Everyday edits (no code)

All of these are plain text files you can edit on github.com:

| What | File |
|---|---|
| Songs in the catalogue and playlist | `data/stems.json` |
| Prices, sale on/off, what each bundle includes | `data/bundles.json` |
| WhatsApp number, email, TikTok handle | `data/site.json` |

**Add a song:** copy a block in `data/stems.json` and fill it in.
- `cover`: link to the song's cover picture. Upload screenshots to your Cloudinary account and paste the link; the site resizes them automatically so they load fast on phones.
- `trim: true` cuts a thin strip off the bottom of the cover. Use it for YouTube screenshots that show a duration or "Mix" badge in the corner.
- `tier`: `standard` or `premium`. Premium buyers get every song. While every song is Standard, the site hides the tier tags and filters.
- `key`, `bpm`, `stems` (number of tracks) are optional and appear under the title.
- `preview`: upload a 20 to 30 second MP3 to `assets/previews/` and put its path here (e.g. `assets/previews/ariaria.mp3`). A play button appears for songs that have one.
- `youtubeId` is optional: if a song has no `cover`, the site uses that YouTube video's thumbnail instead.

**Christmas sale:** in `data/bundles.json`, `sale.active: true` charges `salePrice`. Set it to `false` and the regular `price` applies everywhere: the page, the checkout and the server. To end the sale automatically, set `endsAt`, e.g. `"2027-01-06T00:00:00+01:00"`.

## Brand

- `assets/brand/wordmark.svg`: custom lowercase wordmark. Its letters have "resist" cuts like adire cloth, and the dots are tie-dye rings. `build-wordmark.mjs` regenerates it.
- `assets/brand/mark.svg`, `favicon.svg`: the "oniko p" mark, a tied-circle stitch around the p.
- Fonts: Anybody (display, variable width) and Albert Sans (body), both self-hosted from `assets/fonts/` under the SIL Open Font License.

## Local development

```bash
npm install
npx vercel dev
```

Tests for the pricing rules: `npm test`.
