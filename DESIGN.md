---
name: pjazzstudios
description: Gospel stems store cut from a bolt of hand-dyed adire indigo cloth.
colors:
  vat-950: "#0b173f"
  vat-900: "#11225a"
  vat-800: "#182e72"
  vat-700: "#213d8c"
  vat-600: "#2d4ea6"
  vat-400: "#5f7bd4"
  vat-200: "#aebdf0"
  resist: "#e9eefa"
  resist-2: "#c8d1f2"
  resist-3: "#a3b1e4"
  osun: "#c9372b"
  osun-hi: "#ff8b78"
  line: "rgba(174, 189, 240, .26)"
  pattern: "rgba(169, 181, 234, .085)"
typography:
  display-close:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9.5vw, 8.2rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 130"
  display-hero:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.7rem, 6.1vw, 5.9rem)"
    fontWeight: 860
    lineHeight: 0.94
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 118"
  display-stretch:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 8.4vw, 7.4rem)"
    fontWeight: 880
    lineHeight: 0.92
    letterSpacing: "-0.03em"
  price:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, 4.6vw, 4.2rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontFeature: "'tnum', 'lnum'"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4.4vw, 3.6rem)"
    fontWeight: 840
    lineHeight: 1
    letterSpacing: "-0.022em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 780
    lineHeight: 1.12
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 108"
  body:
    fontFamily: "Albert Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Albert Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 600
    lineHeight: 1.3
  display-arena:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 8vw, 6.4rem)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 125"
  display-gate:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 6vw, 4.6rem)"
    fontWeight: 760
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  display-page:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 5vw, 4.4rem)"
    fontWeight: 880
    lineHeight: 0.96
    letterSpacing: "-0.028em"
    fontVariation: "'wdth' 112"
  display-card:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 6vw, 2.8rem)"
    fontWeight: 860
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 115"
  headline-operate:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 3vw, 2.3rem)"
    fontWeight: 860
    lineHeight: 1.05
    fontVariation: "'wdth' 112"
  subhead:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 820
    lineHeight: 1.1
    fontVariation: "'wdth' 110"
  title-card:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.12
    fontVariation: "'wdth' 108"
  readout:
    fontFamily: "Anybody, Albert Sans, system-ui, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 800
    lineHeight: 1.2
    fontFeature: "'tnum'"
  caption:
    fontFamily: "Albert Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  thumb: "9px"
  control: "10px"
  field: "12px"
  radius: "14px"
  cover: "16px"
  card: "18px"
  piece: "20px"
  frame: "22px"
  sheet: "24px"
  seal: "26px"
  bolt: "6px"
  pill: "999px"
spacing:
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "0.75rem"
  space-4: "1rem"
  space-5: "1.5rem"
  space-6: "2rem"
  space-7: "3rem"
  space-8: "4.5rem"
  space-9: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.pill}"
    padding: "0.7em 1.35em"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.resist}"
    rounded: "{rounded.pill}"
    padding: "0.7em 1.35em"
    height: "48px"
  button-on-resist:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.pill}"
    padding: "0.85em 1.7em"
    height: "56px"
  button-on-resist-hover:
    backgroundColor: "{colors.vat-700}"
  pick:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.radius}"
    padding: "0.85rem 1.15rem 0.9rem"
  pick-prime:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.radius}"
    padding: "0.85rem 1.15rem 0.9rem"
  playlist-row:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist}"
    rounded: "{rounded.radius}"
    padding: "10px 14px 10px 10px"
    height: "92px"
  playlist-row-live:
    backgroundColor: "{colors.vat-700}"
  panel-standard:
    backgroundColor: "{colors.vat-700}"
    textColor: "{colors.resist}"
    padding: "clamp(1.9rem, 3vw, 2.6rem) clamp(1.4rem, 2.4vw, 2.1rem)"
  panel-premium:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    padding: "clamp(1.9rem, 3vw, 2.6rem) clamp(1.4rem, 2.4vw, 2.1rem)"
  filter-chip-checked:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "38px"
  search-input:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist}"
    rounded: "{rounded.pill}"
    padding: "0 16px 0 42px"
    height: "46px"
  sheet:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.sheet}"
    padding: "1.75rem 1.6rem 1.6rem"
  tier-tag:
    textColor: "{colors.resist-2}"
    rounded: "{rounded.pill}"
    padding: "0.18em 0.6em"
  deck:
    backgroundColor: "{colors.vat-950}"
    textColor: "{colors.resist}"
    rounded: "{rounded.frame}"
    padding: "clamp(1rem, 2.4vw, 1.75rem)"
  deck-play:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.pill}"
    size: "64px"
  dial:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.cover}"
    padding: "0.55rem 0.7rem 0.55rem 1rem"
  dial-step:
    backgroundColor: "{colors.vat-700}"
    textColor: "{colors.resist}"
    rounded: "{rounded.field}"
    size: "44px"
  dial-step-hover:
    backgroundColor: "{colors.vat-600}"
  mixer-row:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.field}"
    padding: "6px 10px 6px 14px"
  mixer-toggle:
    backgroundColor: "{colors.vat-700}"
    textColor: "{colors.resist-2}"
    typography: "{typography.readout}"
    rounded: "{rounded.control}"
    height: "38px"
    width: "44px"
  mixer-toggle-pressed:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
  fact-chip:
    textColor: "{colors.resist}"
    typography: "{typography.readout}"
    rounded: "{rounded.field}"
    padding: "0.5rem 0.9rem"
  piece-card:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist}"
    rounded: "{rounded.piece}"
    padding: "1.1rem 1.2rem 1.2rem"
  pick-toggle:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.pill}"
    padding: "0 1.2rem"
    height: "44px"
  pick-toggle-on:
    backgroundColor: "{colors.vat-950}"
    textColor: "{colors.resist}"
  cart-bar:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 22px"
  category-chip:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist-2}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "42px"
  category-chip-checked:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
  form-card:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.sheet}"
    padding: "clamp(1.4rem, 3vw, 2.2rem)"
  form-input:
    backgroundColor: "#ffffff"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "50px"
  kind-card:
    backgroundColor: "#ffffff"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.radius}"
    padding: "0.9rem 1rem"
  seal-card:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.seal}"
    padding: "clamp(1.75rem, 5vw, 2.75rem)"
  library-row:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist}"
    rounded: "{rounded.cover}"
    padding: "1rem 1.1rem 1rem 1.3rem"
  admin-card:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.card}"
    padding: "clamp(1rem, 2.5vw, 1.6rem)"
  admin-row:
    backgroundColor: "{colors.vat-900}"
    textColor: "{colors.resist}"
    rounded: "{rounded.radius}"
    padding: "8px 10px"
  admin-tab:
    textColor: "{colors.resist-2}"
    rounded: "{rounded.pill}"
    padding: "0 0.95rem"
    height: "40px"
  admin-tab-current:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
  admin-input:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  admin-icon:
    backgroundColor: "{colors.vat-800}"
    textColor: "{colors.resist-2}"
    rounded: "{rounded.control}"
    size: "40px"
  toast:
    backgroundColor: "{colors.resist}"
    textColor: "{colors.vat-900}"
    rounded: "{rounded.radius}"
    padding: "0.8rem 1.2rem"
  toast-error:
    backgroundColor: "{colors.osun}"
    textColor: "#ffffff"
---

# Design System: pjazzstudios

## Overview

**Creative North Star: "The Indigo Bolt"**

The store is one length of hand-dyed Yoruba adire cloth. Every surface is a dip in the vat, every piece of type and every control is where starch resisted the dye, and every boundary between sections is a running stitch. The three bundles are panels cut from the same bolt and sewn back together edge to edge, so the purchase decision sits inside the cloth rather than on a separate card grid.

The material is handmade, so its geometry is too: motifs (oniko tied circles, ladders, running stitches) are wobbled SVG tiles with dye bleed, and a soft-light mottle and weave sit over every dyed field so no indigo reads as a flat hex. The type has the cloth's elasticity: Anybody's width axis is part of the identity, set wide and heavy for headlines and pulled in and out on scroll in the extras section. Camwood red is the only warm thing in the system and it means one thing: the sale.

The system refuses the neon-on-black beat-store template: no black grounds, no glow, no gradient text, no fake urgency.

The same bolt carries every other surface. The song page is a long dyed length with a stem-player "deck" sunk into its deepest well; the custom arena is entered by dropping through the surface of the dye vat; the hire form, checkout and success pages lay a resist-white card on the cloth like a starched label sewn on; the buyer library is a plain dyed shelf. The admin portal is an Operate surface: denser, quieter and motionless, but cut from the same tokens, so the owner works inside the same cloth the buyers see.

**Key Characteristics:**
**Key Characteristics:**
- Indigo-only grounds layered by depth (vat-950 through vat-600), never black or grey.
- Resist-white (#e9eefa) for all type and primary controls; inverted resist panels carry the premium choice and the checkout.
- Camwood red reserved for sale stamps, savings figures and the mark's centre dot.
- Running-stitch seams (dashed 2px resist lines) wherever two pieces of cloth meet.
- Anybody wide and heavy for display, Albert Sans for reading.
- Motion that feels like cloth: rising, lifting out of the vat, drawing, turning, rippling.
- A light form-card sub-surface (resist card, indigo text, white inputs) for every place the buyer types.
- One Operate surface (admin) that shares the palette, type and radii but drops the motifs and motion.

## Colors

One dye, many dips: a cool indigo ramp with a resist-white counterpart and a single camwood accent.

### Primary
- **Vat Indigo, Mid Dip** (#11225a, `vat-900`): the page ground, under the soft mottle tile; also the fill of controls on resist surfaces.
- **Vat Indigo, Deep Dip** (#0b173f, `vat-950`): the deepest wells: playlist frame, stem-lanes console, extras section, footer, scrollbar track.
- **Vat Indigo, Light Dip** (#182e72, `vat-800`): alternating section grounds (anatomy, how), playlist rows, the Free panel, inputs and chip tracks.
- **Vat Indigo, First Dip** (#213d8c, `vat-700`): the live playlist row, the Standard panel, hover state of indigo buttons on resist.
- **Vat Indigo, Faint** (#2d4ea6, `vat-600`): thumbnail and swatch fallback ground, muted text on resist surfaces.
- **Washed Indigo** (#5f7bd4, `vat-400`) and **Pale Indigo** (#aebdf0, `vat-200`): selection highlight, stem-lane waveforms, stitch strokes.

### Neutral
- **Resist White** (#e9eefa, `resist`): all primary type on indigo, primary buttons, the premium panel, the checkout sheet, the success card, focus rings.
- **Resist Shadow** (#c8d1f2, `resist-2`): secondary text (ledes, artists, summaries, nav links).
- **Resist Faded** (#a3b1e4, `resist-3`): tertiary text, notes, struck-through original prices, ghost-button outlines.
- **Thread** (`rgba(174,189,240,.26)`, `line`): hairline frames and the dashed seams of lists, FAQ and footer; on dark controls it is the 1px inset ring of chips, dials, cards and admin rows.

### Form Card Sub-surface
Wherever the buyer types or receives a confirmation (checkout sheet, hire form, hire confirmation, success card, admin sign-in), the ground inverts to a resist card: resist (#e9eefa) fill, vat-900 text, vat-700 body copy, vat-600 hints and required markers, and pure white (#ffffff) inputs and choice cards with an indigo hairline. Buttons on it invert to vat-900 fill. Its inner lists (cart lines, purchased lines) sit on a 7% vat-700 wash with 1.5px dashed indigo seams.

### Tertiary
- **Camwood** (#c9372b, `osun`): the sale stamp rim, savings text on resist surfaces, invalid-field borders.
- **Camwood, Lifted** (#ff8b78, `osun-hi`): savings text on indigo, where #c9372b would fail contrast.

### Named Rules
**The Camwood Rule.** Apart from error and destructive states (invalid fields, the error toast, a stem that failed to load, the admin's delete actions), camwood appears only where the sale is: the stamp, the savings line, the mark's centre dot. It never fills a button, a heading or a decoration. Use #ff8b78 for camwood text on indigo and #c9372b on resist.

**The No-Black Rule.** The darkest value in the system is vat-950 (#0b173f). Shadows are black-alpha, but no surface, ground or text is black or neutral grey.

## Typography

**Display Font:** Anybody (variable, wdth 50–150, wght 100–900), with Albert Sans and system-ui fallback. Set heavy (780–900) and wide (wdth 105–130), with negative tracking; the width axis is a live material, not a fixed setting.
**Body Font:** Albert Sans (variable wght), with system-ui fallback. Plain, warm, highly legible on phones.

### Hierarchy
- **Display, Close** (900, clamp(3rem, 9.5vw, 8.2rem), 0.9, -0.035em, wdth 130): the single closing line.
- **Display, Hero** (860, clamp(2.7rem, 6.1vw, 5.9rem), 0.94, -0.025em, wdth 118): the four-line hero headline, each line masked for the rise.
- **Display, Stretch** (880, clamp(2.6rem, 8.4vw, 7.4rem), 0.92, -0.03em, wdth driven 62–150 by scroll): the extras words.
- **Price** (900, clamp(2.8rem, 4.6vw, 4.2rem), 0.95, -0.035em, wdth 112, tabular lining figures): bundle prices; the original price sits beneath at 500, 1.15rem, struck through at 2px.
- **Headline** (840, clamp(2.1rem, 4.4vw, 3.6rem), 1, -0.022em, wdth 112): section headings (`.h2`).
- **Title** (780, 1.12rem, 1.12, wdth 108): song titles in rows and tiles; panel names step up to 820 at 1.5rem.
- **Body** (400, 1.0625rem, 1.6): running text, max ~34em measure; ledes scale to clamp(1.06rem, 1.3vw, 1.22rem).
- **Label** (600, 0.88–0.95rem): pick names, lane buttons, chips, form labels. Tier tags drop to 700 at 0.72rem.
- **Display, Arena** (900, clamp(2.6rem, 8vw, 6.4rem), 0.92, -0.035em, wdth 125): the custom arena title, centred.
- **Display, Gate** (760, clamp(1.9rem, 6vw, 4.6rem), 1): the single word on the dye-vat gate. It enters at wdth 150, +0.32em tracking and 10px blur, and settles to wdth 112, -0.01em, sharp.
- **Display, Page** (880, clamp(2.3rem, 5vw, 4.4rem), 0.96, -0.028em, wdth 112): song titles and the hire and library page titles (`.sp-title`).
- **Display, Card** (860, clamp(2rem, 6vw, 2.8rem), 1, -0.025em, wdth 115): titles inside resist cards (success, hire confirmation).
- **Headline, Operate** (860, clamp(1.7rem, 3vw, 2.3rem), 1.05, wdth 112): admin view titles; admin card headings step down to 820 at 1.25rem.
- **Subhead** (820, 1.5rem, 1.1, wdth 110): in-page section heads on the song page (line-up, notes, reference).
- **Title, Card** (800, 1.25rem, 1.12, wdth 108): custom piece titles; library item names use 800 at 1.12rem.
- **Readout** (800, 1.08–1.15rem, tabular figures): dial values, song facts (key, tempo), mixer toggle letters; piece prices step up to 880 at 1.5rem, the install-help price to 900 at clamp(2.4rem, 5vw, 3.6rem), the cart total to 1.8rem.
- **Caption** (400–700, 0.75–0.85rem): fact labels, dial notes, piece categories, table sub-lines, hints.

### Named Rules
**The Stretch Rule.** Width is Anybody's expressive axis; weight stays heavy. Animate `font-stretch` (as in the extras section), never weight or size.

## Layout

A centered wrap of `min(100% - 2.5rem, 1240px)`. The hero is a full-viewport two-column grid (1.08fr / 0.92fr) with copy left and the playlist strip right, padded `clamp(1.25rem, 4vw, 3.5rem)` horizontally. Sections stack vertically with `clamp(4.5rem, 10vw, 8rem)` block padding and alternate grounds (vat-900, vat-800, vat-950) so each reads as a separate dip. Content grids are asymmetric (0.8/1.2, 0.7/1.3, 0.6/1.4), never equal halves. The catalogue uses `repeat(auto-fill, minmax(230px, 1fr))` and collapses to two columns under 640px.

Spacing follows a 9-step scale from 0.25rem to 7rem. Breakpoints: 1080px (bundle panels stack, premium first), 900px (single column, nav links hidden, playlist becomes a horizontal tilted band, the how-it-works thread turns vertical), 640px (two-column catalogue, checkout becomes a bottom sheet). Fixed nav is 68px (60px on mobile).

Inner pages pad sections at `clamp(3rem, 7vw, 5.5rem)` (song), `clamp(3.5rem, 8vw, 6rem)` (arena) and `clamp(2.5rem, 6vw, 4rem)` (library), keeping the asymmetric two-column habit: song hero 1.15/1, song body 1.2/1, hire 0.9/1.1, arena help 1.3/auto. The arena grid is `repeat(auto-fill, minmax(260px, 1fr))`; the song page's "more" list `minmax(180px, 1fr)`. The admin is a narrower `min(100% - 2rem, 1120px)` column under a sticky blurred bar, with stacked cards at a 1.5rem gap and `minmax(240px, 1fr)` form grids. Extra breakpoints: 820px (admin rows wrap to two lines, tabs scroll), 760px (arena help and cart bar go full width), 520px (hire form fields and kind cards go single column).

## Elevation & Depth

Depth comes from dye depth first: deeper indigo reads as further down. Shadows are soft, long and low, dropping objects onto the cloth rather than floating them; there are no hard offset shadows and no glow.

**Shadow Vocabulary:**
- **Lift** (`0 1px 0 rgba(255,255,255,.4) inset, 0 10px 24px -12px rgba(0,0,0,.7)`): resist buttons; deepens to `0 16px 30px -14px rgba(0,0,0,.8)` on hover.
- **Frame** (`0 0 0 1px var(--line), 0 40px 80px -30px rgba(0,0,0,.8)`): the playlist strip and stem-lanes console.
- **Live row** (`0 0 0 1.5px var(--resist-3), 0 18px 40px -18px rgba(0,0,0,.8)`): the "now playing" row.
- **Bolt** (`0 50px 90px -50px rgba(0,0,0,.9)`): the sewn bundle panels.
- **Sheet** (`0 40px 100px -20px rgba(0,0,0,.8)`): checkout dialog and success card.
- **Outline** (`inset 0 0 0 1.5px var(--resist-3)`): ghost buttons, tier tags, contact pills.
- **Hairline** (`inset 0 0 0 1px var(--line)`): dark containers that sit on the cloth without lifting: dials, fact chips, category chips, library rows, admin cards and rows, arena empty state.
- **Cover** (`0 0 0 1px var(--line), 0 40px 80px -36px rgba(0,0,0,.85)`): the song cover, tilted -1.2deg; the deck uses the Frame shadow at `-40px` spread.
- **Picked** (`0 0 0 2px var(--resist), 0 30px 50px -30px rgba(0,0,0,.9)`): a custom piece the buyer has picked.
- **Float** (`0 24px 50px -16px rgba(0,0,0,.85)`; toasts `0 20px 40px -14px rgba(0,0,0,.8)`): fixed resist pills docked at the bottom (cart bar, preview player, admin toast).
- **Card** (`0 40px 90px -40px rgba(0,0,0,.9)`): the hire form card.

**The Seam Rule.** Where two pieces of cloth meet, sew them: a 2px running stitch (dash about 8–10px, round caps, pale indigo at 0.3–0.7 opacity) between sections, between bundle panels, on the playlist selvedges, and as `2px dashed var(--line)` under list rows, FAQ items and the footer. Never a solid rule.

## Shapes

Two families. Controls are pills (999px): buttons, chips, search, tier tags, contact links, the preview player. Containers are softly rounded, stepping up with size: thumbnails 9px; small controls inside dark tools 10px (mixer toggles, admin inputs, selects and icon buttons); inputs, fact chips and mixer rows 12px; picks, rows, kind cards and toasts 14px; the song cover, dials and library rows 16px; admin cards 18px; custom pieces and the stem-lanes console 20px; the playlist frame, the deck and the arena empty state 22px; the sheet and hire form card 24px; the success card 26px. Square-ish controls that live inside a tool (dial steps 12px, mixer toggles 10px) are rounded rectangles, not pills; free-standing controls stay pills. The bundle bolt is nearly square (6px at its outer corners, 0 between panels) because it is one cut piece of cloth. Circles carry the brand: the mark, the rotating stamp, the how-it-works knots (concentric resist rings like a tied oniko), the FAQ toggles.

Motif tiles live in `assets/cloth/` (oniko, oniko-soft, oniko-ink, ladder, ladder-ink, stitch, mottle, mottle-soft, weave) and are applied as `.cloth--*` pseudo-element backgrounds; generated by `build-cloth.mjs`.

## Components

**Buttons.** Confident resist pills. Primary: resist on indigo, 700 Albert Sans 1rem, 48px min height, Lift shadow; hover lifts 2px, active presses to scale 0.98, disabled drops to 0.6 opacity. Ghost: transparent with a 1.5px resist-3 inset outline that brightens to resist on hover. On resist surfaces (premium panel, sheet, success card) the button inverts to vat-900 fill with vat-700 hover. Sizes: small 40px, big 56px, block full width.

**Price picks.** The hero's two buy cards. Standard is outlined (1.5px resist-3 border over 70% vat-900); Premium (`pick--prime`) is solid resist with the camwood stamp pinned off its top-right corner at 12deg. Both lift 3px on hover. Name in label type, price in Anybody 850 at 1.85rem with the original struck beside it.

**Sale stamp.** A camwood disc with a dashed white inner ring, ring text set at 0.16em tracking, and a large Anybody figure; it slams in (scale 1.6 to 1) and its text ring turns once every 40s.

**Bundle panels (signature).** Three panels sewn into one bolt, widths 0.82 / 1 / 1.25: Free on vat-800 with the stitch motif, Standard on vat-700 with the ladder motif, Premium on resist with the indigo oniko motif. Stitched selvedges run along the top and bottom of the bolt and stitched seams between panels. Each panel holds name, summary, price block (now, was, savings in camwood), includes list with SVG check icons, and a bottom-aligned button.

**Playlist strip (signature).** A vat-950 frame tilted `rotate(-3.5deg) rotateY(-10deg)`, faded top and bottom by a mask, with stitched selvedges on both sides. Rows (92px, vat-800, 14px radius) hold a 16:9 thumbnail, title, artist, meta and a play button. The track drifts and answers wheel, drag and page scroll with inertia; the centre row becomes `is-live` (vat-700, scale 1.045, resist-3 ring, animated three-bar equaliser). On mobile it becomes a horizontal band rotated -2.5deg with 196px cards.

**Stem lanes.** A vat-950 console with a lane per stem: a 38px lane button (vat-800, pressed state resist) and a waveform. Soloing dims the other lanes to 0.22; a 2px resist playhead sweeps once the section is in view.

**Catalogue tiles.** 16:9 thumbnail (YouTube art or a dyed swatch with a motif and the title set in Anybody 860), a tier tag pinned top-left, a 44px resist play button bottom-right, then title, artist and meta. Hover lifts 4px with a -0.6deg tilt.

**Inputs and filters.** Search is a 46px pill on vat-800 with a line border that brightens to resist-2 on focus. Filters are a segmented pill track; the checked option is solid resist. Checkout fields are 50px, 12px radius, white fill, indigo text, with a 4px indigo focus halo and camwood invalid border.

**Checkout sheet.** A resist dialog (480px max, 24px radius) over a blurred indigo backdrop; it rises 24px in, and below 640px docks to the bottom as a sheet. Holds tier, title, price, includes, email field, a big indigo button with a spinner loading state, and a lock-icon fine print.

**Song facts and reference.** Facts (key, tempo, length) are 12px chips on 55% vat-950 with a hairline, caption label over a Readout value. The line-up is a numbered list with Anybody numerals in resist-3 and 2px dashed seams. The reference video is a 14px-radius 16:9 frame on vat-950 showing the thumbnail at 82% opacity with a resist "play" pill pinned bottom-left; clicking swaps in the embed.

**Stem deck (signature).** The song page's player: a vat-950 well (22px radius, Frame shadow) inside a vat-800 section. Transport is a 64px resist circle play button (scales 1.06 on hover, 0.45 opacity disabled; 56px on phones) beside a seek bar with tabular times. Range inputs everywhere in the deck use a 6px vat-700 track and an 18px resist thumb. Speed and key are **dials**: a 16px-radius vat-900 tile with a hairline, a resist-2 label, two 44px vat-700 step buttons (vat-600 on hover), a Readout value and a full-width range and note beneath. A pill reset button with a thread outline sits beside them. The **mixer** is a stack of 12px vat-900 rows (name, mute and solo toggles, volume range); toggles are 44x38px, 10px radius, Anybody letters, pressed state solid resist. Silent rows dim to 0.45; a failed stem dims to 0.6 with a camwood "couldn't load" note. A 2px dashed seam separates the "play your own file" strip at the bottom.

**Dye-vat gate (signature motion).** The custom arena's entrance. A fixed full-screen radial indigo well with the mottle tile at 0.7, four concentric resist rings (alternating solid and dashed, 1.5px) rippling out from scale 0.2 to 5.2 over 3.6s, staggered 0.7s; the words "The Custom Arena" settle from blur and wide tracking over 2.4s. After 3.2s (0.9s on a repeat visit in the same session, with a 0.8s settle) a radial mask hole opens from the centre to 120vmax over 1.3s on the ease-io curve while the gate fades, then the page's hero and pieces rise 26px into place with a 70ms stagger. A "Skip" pill fades in at 1s. Nav is hidden while gated. Under reduced motion the gate is never shown.

**Custom piece card.** A 20px vat-800 card with a hairline: 4:3 art (image, or a vat-700 swatch with the soft oniko tile and the name in Anybody 900 wdth 130), then caption category, Title Card name, resist-2 description, optional audio preview, and a footer with the price and a pick toggle. Lifts 3px on hover; when picked it takes the Picked ring.

**Pick toggle.** A 44px pill: resist with vat-900 text ("Add") off; vat-950 with resist text and a 1.5px resist inset ring ("Picked") on. Presses to scale 0.96.

**Category chips.** 42px vat-800 pills with a hairline and resist-2 text; the checked one is solid resist without a ring.

**Cart bar.** A fixed resist pill docked bottom-centre (Float shadow) holding count and total in Anybody 850 and an indigo button; it rises in on the ease-out curve, and spans the width below 760px. Its checkout reuses the sheet with a washed cart list and a 1.8rem total.

**Form card (light sub-surface).** The hire form and confirmation: a 24px resist card with the Card shadow, vat-900 text, inputs as in the checkout (50px, 12px, white) and textareas to match (120px min, vertical resize). **Kind radio cards** sit in a two-column grid: white 14px tiles with a 1.5px 25% indigo inset ring, Anybody name and vat-600 caption; checked turns the ring to 2px vat-700 on a 6% indigo wash; keyboard focus draws a 2px vat-700 outline. The submit button shows a spinner when loading. The confirmation centres the stitched mark on a vat-900 disc.

**Success card.** A 520px resist seal (26px radius, Sheet shadow) centred on the cloth, the mark turning every 30s, a Display Card title, purchased lines on the washed list, and indigo / indigo-outline ghost buttons.

**Library rows.** 16px vat-800 rows with a hairline: item name in Anybody 800, a resist-3 caption, and the download action at the right; the install-help block is a matching 16px panel.

**Admin (Operate surface).** Shares every token but drops motifs, seams and entrance motion. A sticky bar (92% vat-950, 10px blur, 1px thread underline) holds the wordmark, a resist "Admin" tag, pill **tabs** (40px, resist-2; hover vat-800; current solid resist) with count badges, and a thread-outlined sign-out pill. Content sits in 18px vat-900 **cards** with a hairline. **List rows** are 14px vat-900 tiles: a 72px 16:9 thumbnail (8px radius), title and caption, an inline rename field that only shows a border on hover or focus, up/down and edit **icon buttons** (40px, 10px radius, vat-800; vat-700 hover; 0.3 opacity disabled), selects and a status **pill** (solid resist on, thread-outlined off). **Forms** use 44px vat-800 inputs and selects (10px radius, 1.5px thread border, resist-2 border and a 3px 12% resist halo on focus). The orders **table** has resist-3 headers over a 1px thread rule, faint row rules and right-aligned tabular amounts. New requests carry a 1.5px resist-2 ring. **Toasts** are 14px resist pills docked bottom-centre; errors turn camwood with white text. The sign-in card is the light form-card sub-surface.

**Navigation.** Fixed 68px bar, transparent over the hero, turning 88% vat-950 with a blur and a thread hairline once scrolled. Custom monoline wordmark at left, resist-2 links at right.

**Wordmark and mark.** The wordmark is custom monoline lowercase "pjazzstudios" with resist cuts and tie-dye ring dots (`assets/brand/`, built by `build-wordmark.mjs`); its strokes draw on load. The mark is a stitched circle around a "p" with a camwood centre dot; it turns slowly on the about and success pages.

## Do's and Don'ts

### Do:
- **Do** ground every surface in the vat ramp (#0b173f, #11225a, #182e72, #213d8c, #2d4ea6) with the mottle and weave overlay.
- **Do** set all type and primary controls in resist white (#e9eefa), stepping down to #c8d1f2 and #a3b1e4 for secondary and tertiary text.
- **Do** keep camwood (#c9372b, #ff8b78 on indigo) for sale stamps, savings figures and the mark's centre dot only.
- **Do** sew sections, panels and list rows together with 2px running-stitch seams.
- **Do** set display type in Anybody at 780–900 weight and 105–130% width with negative tracking; animate width, not weight.
- **Do** use pills (999px) for controls and 9–24px radii for containers.
- **Do** move like cloth: lines rise from a mask, sections lift out of the vat with a clip-path reveal on `cubic-bezier(.16, 1, .3, 1)`, strokes draw, rings turn; all of it collapses under reduced motion.
- **Do** put every form and confirmation on the light form-card sub-surface: resist (#e9eefa) card, vat-900 text, white (#ffffff) inputs, vat-900 buttons.
- **Do** keep tool controls inside dark wells as rounded rectangles (10–12px) and free-standing controls as pills.
- **Do** keep the admin on the same tokens with less ornament: vat-950 ground, 18px vat-900 cards, hairline rings, no motifs or entrance motion.

### Don't:
- **Don't** use black, neutral grey or neon anywhere; the darkest value is #0b173f.
- **Don't** use camwood for buttons, headings, icons or decoration.
- **Don't** draw solid divider rules where a stitch belongs.
- **Don't** add glow, gradient text or hard offset shadows; shadows are long, soft and low.
- **Don't** separate the bundles into floating cards; they are one sewn bolt.
- **Don't** add countdown timers, invented testimonials or sales numbers.
- **Don't** show the dye-vat gate on every visit at full length or under reduced motion; repeat visits get the quick version, and Skip is always offered.
