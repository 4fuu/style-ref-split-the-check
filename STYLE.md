# Split the Check style notes

The [reference interaction](https://x.com/kshvbgde/status/2138198384519614711) makes splitting a bill feel like a receipt printer: a mint-orange dispenser head feeds a zigzag ticket, the five participants sit as wobbly sticker tiles, the share rolls like an odometer, and pressing **Split bill** flies the chosen avatars into itemized receipt lines. Every measurement below was taken from the 1404 × 1404, 120 fps recording (21.37 s). The component's layout is in 702-wide stage design px, exactly half the recording; the replica page scales that stage to the viewport width.

![Idle, only You, a three-way receipt and the edited $2300.00 receipt](examples/media/states.png)

## One ticket, measured

| Part | Size (design px) | Notes |
| --- | --- | --- |
| Stage | 702 × 702 | Flat `#EEEDEF`; the whole ticket is centred at y 348.75. |
| Dispenser head | 376 × 104, r 27 | 3 px of highlight along the top edge; vertical gradient `#FF9A5A → #FE8640 → #FE7E3A → #FD6C2A → #E95A20 → #C54818`; drop shadow 16 px at 22% + 6 px at 12%. |
| Slot | 344 × 11.5, r 6 | Centred at (188, 69.5) inside the head; groove gradient `#0D0300 → #2A2219` with a 1.5 px inset shadow, a 5.5 px upward shadow cast onto the orange shell above, and a 1 px warm lip light below. |
| LED | 6 px core + 2 px dark ring | Centre (293.75, 34.25) of the head; `#FBEB8A` yellow in selection, `#BEFC6E` green on the receipt, 0.28 s crossfade. |
| Vents | 5 × 3 × 16, gap 6, r 2 | Right 24 px, top 26.5 px of the head; `#4B1D0B`. |
| Title | 22 px / 700, −0.06 em | Inter Tight, `#24130A`, left 25 px, ink 8 px below the head's top. |
| Receipt paper | 324 wide | `#FFFDF8`; top edge sits 75.5 px below the head top, tucked 7.5 px inside the slot so its top is hidden in the groove; soft two-layer drop shadow. |
| Tear | 36 teeth, pitch 9, depth 5.5 | Downward triangles cut with `clip-path`; paper ends 5.5 px below the tear line. |
| Top shade | 32 tall | Contact shadow from the slot lip: `rgba(28,22,16,.46) → 0` over the first 7.5 px (paper luma 147 → 251 across 16 recording px), then a faint ambient falloff peaking at 2.2% near 16 px. |
| Total line | ink top 27.5 (103 below the head top), left 23 | Inter Tight 700, 42.3 px, −0.117 em; `$200.00` ink 141 × 38.5. Pencil 21 px, right 18. |
| Dividers | 1 px dashed | x 23 to 303.5; dashes 4.6 on, 4.3 off, `#B4B0AA`. Divider 1 at y 90. |
| Avatar tiles | 5 × 56, pitch 63 | Top y 111.5, row inset 8 px; wobbly radii 25–30%, shadow `0 2.5px 5px rgba(45,32,24,.16)`. |
| Name labels | 11.7 px / 500 | Inter, centred under each tile at y 180.5. |
| Badge | 23 px circle at (39.5, 40.5) in the tile | Selected `#191514` disc, 2.5 px white ring, white check; excluded white disc, `#1D1B1B` plus. |
| You pay row | top 231, height 21 | Label Inter 600 15 px; amount Roboto Mono 700 17.5 px, right-aligned to x 301. |
| Split bill | 281.5 × 41.5, r 14 | Top 270; gradient `#2B2C2F → #17181A → #232426`, inset top highlight, 3 px bottom shadow; label Inter 600 14.3 px. Disabled: `#9B9B9B → #8C8C8C`. |
| Receipt rows | 40 pitch, row 1 centre 116.1 | Avatar 29 px at x 22.5; name Inter 500 14 px at x 62.5; dotted leader 6.2 px pitch, dots `#B7B3AD`, baseline-offset 8.5 px; amount Roboto Mono 700 14 px, right 22. |
| Receipt divider | y 142 + 40(n − 1) | Last row centre + 21.25. |
| Edit split | 281.5 × 40, r 14 | Top divider + 16.5; white with a 7% inset ring and 4 px soft shadow; label Inter 600 14.3 px. |
| Paper height | 339.5 selection; receipt `223.75 + 40(n − 1)` | 303.75 for 3 rows, 383.75 for 5; the whole head + paper stays vertically centred, so taller receipts lift the head. |

Colours sampled from the recording: stage `#EEEDEF`, head orange `#FE8640 → #FD6C2A`, head lip `#E95A20 → #C54818`, paper `#FFFDF8`, ink `#1F1C1C`, dividers `#B4B0AA`, tile backgrounds `#F4743D`, `#9FE051`, `#FF8BC4`, `#B69CFD`, `#57B2FC`, badge ink `#191514`, dark button `#17181A`, white button `#FFFFFF`, edit ring `#F26822`.

Type is Inter Tight 700 for the title and total, Inter 500–600 for labels, and Roboto Mono 700 for every money figure (its slashed zero and square period match the reference's `$40.00`). All three are bundled WOFF2 files under `src/components/split-the-check/fonts/`; tracking was tuned so the ink widths match the recording within a recording pixel (`$200.00` 282 px, title 256 px, `$40.00` 122 px at 2×).

## The five stickers

Each avatar is a 112-unit inline SVG over a CSS tile. The tile is a near-square with four different corner radii per axis to mimic the hand-drawn wobble, tilted −1.6° to +0.8° and filled with flat colour. Inside it, every outer silhouette is painted twice: a white stroke 11.6 with `paint-order: stroke` behind a 3.8 ink outline (`#171512`), which gives the die-cut sticker edge. Facial features sit on top with flat fills and rounded caps.

- **You**: an eight-lobed lavender cloud (`#B79CFD`) built from quadratic bumps between cusps at r 29.5 and peaks at r 36.5, vertical oval eyes, a wide open smile and short pink blush strokes.
- **Maya**: a cream bunny (`#F5ECDD`) drawn as one merged head-and-ears silhouette so the outline stays continuous, with dot eyes, a rounded triangle nose, a small "w" mouth and blush ovals.
- **Leo**: eight `#FFD43B` petals (rx 8.8, ry 11 at r 30, offset 7°), a cream face disc r 22.5 with one open eye, a winking arc, and a smile.
- **Sam**: a `#7DDC4F` frog head whose two humps frame 22 px white eyes, 11 px pupils with a white glint, pink blush at the outer corners, and a wide smile.
- **Jo**: a `#F57C2E` cat head with pointed ears, three short forehead stripes, dot eyes, pink blush, a small nose and "w" mouth, two short whiskers per side.

In receipt rows the same tile component is rendered at 29 px (percent radii keep the corners proportional). During the morph the flying avatar is the 56 px tile scaled through a transform, so strokes, radii and shadows scale together.

## Numbers that roll

The **You pay** figure and every receipt amount use `RollingText`, a monospaced odometer. Glyphs are laid out as 1-character cells aligned from the right, so `$40.00 → $460.00` grows a new left column without shifting existing digits. A changed column renders two layers: the old glyph eases up 110% of the line height while fading to 15%, and the new glyph eases in from below with the same 340 ms `cubic-bezier(.22,.7,.3,1)` curve. Cells that did not change stay still. When the share becomes shorter, extra columns disappear immediately; the whole field is right-aligned so the `$` sits at the right edge of the value.

Shares use cumulative rounding: `share_i = round(T · (i + 1) / n) − round(T · i / n)` in cents. For $200 and three people this gives `66.67 / 66.66 / 66.67` — the same middle penny reduction the recording shows — and the sum is always exactly `T`.

## One morph, two directions

The component holds `mode` (`select` | `receipt`), a transient `phase` (`toReceipt` | `toSelect`, 500 ms) and a list of flying avatars. Before changing mode it measures each `[data-slot]` relative to the paper; after the DOM update a `useLayoutEffect` measures the destination layer's slots. People present on both sides get a flying layer: an absolutely positioned copy at the source rect whose transform animates `translate(dx, dy) scale(to.w / from.w)` over 440 ms `cubic-bezier(.3,1.06,.42,1)` from a top-left origin. Source and destination slots are hidden while flying.

- **Selection leaves**: name labels, You pay, the second divider and the dark/lit button layers fade in 180–200 ms; excluded avatars drift down 4 px and shrink to 94% while fading in 200 ms.
- **Receipt enters**: row names, leaders and amounts rise 5 px and fade in over 340 ms after a 100 ms delay; the receipt divider fades in after 120 ms; the dark button layers crossfade out while the white **Edit split** layers crossfade in; the LED shifts yellow → green in 280 ms.
- **Paper**: height interpolates over 460 ms `cubic-bezier(.3,.72,.2,1)` between 339.5 px and `223.75 + 40(n − 1)` px. Button top and height use the same curve so it rides down into place. Because the demo centers the ticket vertically, the shift is continuous through the morph.
- **Flight**: `transform` runs 420 ms `cubic-bezier(.25,.72,.25,1)` from the top-left origin, no overshoot; the flying copy carries its own check badge sized in percentages of the tile (70.5% / 72.3%, 41.1% wide) so it lands on the real badge pixel for pixel. On the way in the badge fades off over 400 ms (fully gone at 92%); on the way back it fades in attached to the tile after 120 ms (260 ms) and is fully formed before landing. The flying badge never animates its own scale — opacity only — so its circle and white ring change size purely with the tile. Its ring and drop shadow are multiplied by `--stc-fly-k` (source box size / 56) because the flying layer is scaled by the destination ratio, keeping the white ring visually 2.5 px at the handoff instead of blowing up to 4.8 px. At 500 ms the flying copy is swapped for the real slot, whose layout box matches the flight's final rect exactly (slots are measured with transforms suspended).
- **Interruptions**: every morph is started from a fresh capture — `captureCurrent(layer)` takes slot layout boxes for people at rest and the live `getBoundingClientRect()` of every `.stc-fly` element for people in the air, then clears the old flight so the new layer mounts exactly at those mid-air rects and relaunches toward the new targets. Pressing the main button during a flight reverses it from the current positions; during the return, the flying avatars are pointer-enabled buttons that toggle their person in place (deselected pose `translateY(7.1%) scale(.965)` inside the flying box and the plus badge swap are percentage-based so they stay glued at any flight scale). The same mechanism covers tapping `Edit split` while still flying into the receipt.
- **Reverse**: the same machinery runs with source and destination swapped. The receipt layer fades out over 220 ms while the selection's labels, You pay row and divider fade in over 300 ms after an 80 ms delay. People excluded from the receipt have no row, so on the way back they fade in over 300 ms after a 100 ms delay with the independent `translate`/`scale` properties easing from 0.9 and +5 px to rest — no spring overshoot. The button, paper height and flights use the same smooth curves in both directions, and the check badges arrive attached to the flying tiles instead of popping in at the handoff.

Toggle feedback: the face wrapper transitions `transform` over 320 ms `cubic-bezier(.34,1.4,.5,1)` from `none` to `translateY(4px) scale(.965)`. The badge swaps single in, single out: the outgoing glyph fades and rotates away over 130 ms with no delay, the disc flips its background over 140 ms from 70 ms, and only then does the incoming glyph spring in (220 ms, 140 ms delay) — the two glyphs never overlap. The primary button presses to 97.2% in 160 ms.

## The recorded choreography

The demo's `autoplay` replays the reference timeline; any real interaction fires `onUserInteract` and the page turns autoplay off.

| Time | What happens |
| --- | --- |
| 0 s | Idle: all five selected, You pay `$40.00`, LED yellow. |
| 2.35 s | Maya leaves: `$40.00 → $50.00`. |
| 2.80 s | Leo leaves: `$50.00 → $66.67`. |
| 3.15 s | Sam leaves: `$66.67 → $100.00`. |
| 3.85 s | Jo leaves: `$100.00 → $200.00`; Split bill greys out. |
| 4.85 s | Sam returns: `$100.00`. |
| 5.20 s | Jo returns: `$66.67`. |
| 6.50 s | Split bill: 3-row receipt `You $66.67 / Sam $66.66 / Jo $66.67`; LED green. |
| 8.10 s | Edit split: morph back to selection, LED yellow. |
| 9.00 s | Maya returns: `$50.00`. |
| 9.50 s | Leo returns: `$40.00`. |
| 10.00 s | Split bill: 5-row receipt, `$40.00` each. |
| 12.85 s | Edit split: back to selection. |
| 14.50 s | Tap the total: orange edit ring appears around `200.00`. |
| 15.20 s | Type `3`: total `$2300.00`; You pay rolls `$40.00 → $460.00`. |
| 18.15 s | Commit the total (blur). |
| 20.10 s | Split bill: 5-row receipt, `$460.00` each. |
| 22.40 s | Reset for the loop. |
