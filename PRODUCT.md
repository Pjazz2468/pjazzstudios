# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
delegated: static HTML/CSS/vanilla JS (no build step, fast on mobile data) hosted on Vercel, plus Vercel serverless functions in `/api` that create and verify Paystack transactions server-side.

## Users
- **Primary:** Nigerian and African gospel musicians: keyboardists, church music directors, worship leaders, bassists, drummers and home-studio producers. They arrive mostly on a phone, from a paid ad on Instagram, TikTok or YouTube. They want multitrack stems of songs they already play in church (e.g. SMJ "Ariaria") so they can learn parts, rehearse, remix or perform with backing tracks.
- **Secondary:** producers looking for loops, VST plugins and VST instruments.

## Product Purpose
pjazzstudios is where Pjazz, a gospel producer, shows his craft and sells stem bundles. A visitor who taps an ad should be able to see what's inside, pick a bundle (Free, Standard or Premium) and pay with Paystack in a few taps. Success means paid conversions from ad traffic, plus free-bundle signups that build trust and an email list.

## Positioning
Stems made by a working gospel producer for the songs gospel musicians actually play, priced for the local market, in naira, with Paystack.

## Operating Context
- Traffic comes from ad links, so the destination has to make sense with no prior context.
- People pay with Paystack (card, bank transfer, USSD) in NGN.
- Delivery: after the server verifies a payment, the buyer gets the bundle's download link (Google Drive/Dropbox) on the success page. Paystack also emails a receipt.
- Seasonal promotions: Christmas sale (Standard ₦15,000 → ₦2,000, Premium ₦40,000 → ₦5,000).

## Capabilities and Constraints
- Three tiers: **Free** (loops and selected material, unlocked by email), **Standard**, **Premium** (stems plus loops, VST plugins and instruments).
- The catalogue grows over time. Adding a stem should mean editing one data file, not markup.
- Stem artwork uses the reference song's YouTube thumbnail (`img.youtube.com/vi/<id>/hqdefault.jpg`).
- Secrets (Paystack secret key, download URLs) live only in Vercel environment variables, never in the client.
- Open: the exact contents of each tier, the full stem list (the owner will send screenshots), and real social handles.

## Brand Commitments
- Name: **pjazzstudios** (lowercase in the wordmark). Needs a unique logo and a custom wordmark.
- Contact channels: WhatsApp, Email, TikTok.

## Evidence on Hand
- No testimonials, sales numbers or audio previews yet. Do not invent any.
- One confirmed reference song: SMJ "Ariaria". Other catalogue entries are placeholders until the owner sends the list.

## Product Principles
1. An ad click becomes a purchase in under a minute on a phone.
2. Show the craft: the work itself (stems, songs) is the persuasion.
3. Price honesty: the sale shows the real original and discounted price, with no fake countdown pressure.
4. The owner edits data, never layout.
