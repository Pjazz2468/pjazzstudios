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
rounded:
  thumb: "9px"
  field: "12px"
  radius: "14px"
  frame: "22px"
  sheet: "24px"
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
---

# Design System: pjazzstudios

## Overview

**Creative North Star: "The Indigo Bolt"**

The store is one length of hand-dyed Yoruba adire cloth. Every surface is a dip in the vat, every piece of type and every control is where starch resisted the dye, and every boundary between sections is a running stitch. The three bundles are panels cut from the same bolt and sewn back together edge to edge, so the purchase decision sits inside the cloth rather than on a separate card grid.

The material is handmade, so its geometry is too: motifs (oniko tied circles, ladders, running stitches) are wobbled SVG tiles with dye bleed, and a soft-light mottle and weave sit over every dyed field so no indigo reads as a flat hex. The type has the cloth's elasticity: Anybody's width axis is part of the identity, set wide and heavy for headlines and pulled in and out on scroll in the extras section. Camwood red is the only warm thing in the system and it means one thing: the sale.

The system refuses the neon-on-black beat-store template: no black grounds, no glow, no gradient text, no fake urgency.

**Key Characteristics:**
- Indigo-only grounds layered by depth (vat-950 through vat-600), never black or grey.
- Resist-white (#e9eefa) for all type and primary controls; inverted resist panels carry the premium choice and the checkout.
- Camwood red reserved for sale stamps, savings figures and the mark's centre dot.
- Running-stitch seams (dashed 2px resist lines) wherever two pieces of cloth meet.
- Anybody wide and heavy for display, Albert Sans for reading.
- Motion that feels like cloth: rising, lifting out of the vat, drawing, turning.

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
- **Thread** (`rgba(174,189,240,.26)`, `line`): hairline frames and the dashed seams of lists, FAQ and footer.

### Tertiary
- **Camwood** (#c9372b, `osun`): the sale stamp rim, savings text on resist surfaces, invalid-field borders.
- **Camwood, Lifted** (#ff8b78, `osun-hi`): savings text on indigo, where #c9372b would fail contrast.

### Named Rules
**The Camwood Rule.** Apart from form error states, camwood appears only where the sale is: the stamp, the savings line, the mark's centre dot. It never fills a button, a heading or a decoration. Use #ff8b78 for camwood text on indigo and #c9372b on resist.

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

### Named Rules
**The Stretch Rule.** Width is Anybody's expressive axis; weight stays heavy. Animate `font-stretch` (as in the extras section), never weight or size.

## Layout

A centered wrap of `min(100% - 2.5rem, 1240px)`. The hero is a full-viewport two-column grid (1.08fr / 0.92fr) with copy left and the playlist strip right, padded `clamp(1.25rem, 4vw, 3.5rem)` horizontally. Sections stack vertically with `clamp(4.5rem, 10vw, 8rem)` block padding and alternate grounds (vat-900, vat-800, vat-950) so each reads as a separate dip. Content grids are asymmetric (0.8/1.2, 0.7/1.3, 0.6/1.4), never equal halves. The catalogue uses `repeat(auto-fill, minmax(230px, 1fr))` and collapses to two columns under 640px.

Spacing follows a 9-step scale from 0.25rem to 7rem. Breakpoints: 1080px (bundle panels stack, premium first), 900px (single column, nav links hidden, playlist becomes a horizontal tilted band, the how-it-works thread turns vertical), 640px (two-column catalogue, checkout becomes a bottom sheet). Fixed nav is 68px (60px on mobile).

## Elevation & Depth

Depth comes from dye depth first: deeper indigo reads as further down. Shadows are soft, long and low, dropping objects onto the cloth rather than floating them; there are no hard offset shadows and no glow.

**Shadow Vocabulary:**
- **Lift** (`0 1px 0 rgba(255,255,255,.4) inset, 0 10px 24px -12px rgba(0,0,0,.7)`): resist buttons; deepens to `0 16px 30px -14px rgba(0,0,0,.8)` on hover.
- **Frame** (`0 0 0 1px var(--line), 0 40px 80px -30px rgba(0,0,0,.8)`): the playlist strip and stem-lanes console.
- **Live row** (`0 0 0 1.5px var(--resist-3), 0 18px 40px -18px rgba(0,0,0,.8)`): the "now playing" row.
- **Bolt** (`0 50px 90px -50px rgba(0,0,0,.9)`): the sewn bundle panels.
- **Sheet** (`0 40px 100px -20px rgba(0,0,0,.8)`): checkout dialog and success card.
- **Outline** (`inset 0 0 0 1.5px var(--resist-3)`): ghost buttons, tier tags, contact pills.

**The Seam Rule.** Where two pieces of cloth meet, sew them: a 2px running stitch (dash about 8–10px, round caps, pale indigo at 0.3–0.7 opacity) between sections, between bundle panels, on the playlist selvedges, and as `2px dashed var(--line)` under list rows, FAQ items and the footer. Never a solid rule.

## Shapes

Two families. Controls are pills (999px): buttons, chips, search, tier tags, contact links, the preview player. Containers are softly rounded: thumbnails 9px, inputs 12px, picks and rows 14px, the playlist frame 22px, the sheet 24px, the success card 26px. The bundle bolt is nearly square (6px at its outer corners, 0 between panels) because it is one cut piece of cloth. Circles carry the brand: the mark, the rotating stamp, the how-it-works knots (concentric resist rings like a tied oniko), the FAQ toggles.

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

### Don't:
- **Don't** use black, neutral grey or neon anywhere; the darkest value is #0b173f.
- **Don't** use camwood for buttons, headings, icons or decoration.
- **Don't** draw solid divider rules where a stitch belongs.
- **Don't** add glow, gradient text or hard offset shadows; shadows are long, soft and low.
- **Don't** separate the bundles into floating cards; they are one sewn bolt.
- **Don't** add countdown timers, invented testimonials or sales numbers.
