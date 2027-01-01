# Split the Check

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

Tap people to split a $200 check: their avatars settle down with a white `+` badge when excluded and spring back with a dark check when included, the **You pay** share rolls like an odometer, and pressing **Split bill** morphs the ticket into a printed receipt. The avatars fly from the row into the receipt lines, the paper resizes and re-centers, the LED switches from yellow to green, and the button crossfades to **Edit split**. Click the total to retype it and every share recalculates live.

**[Try Split the Check](https://4fuu.github.io/style-ref-split-the-check/)** · [Style notes](STYLE.md) · [Original interaction by @kshvbgde](https://x.com/kshvbgde/status/2138198384519614711)

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="360" alt="Toggling people changes the rolling share, Split bill prints a three-person receipt, Edit split returns to selection, the total is retyped to $2300.00 and the five-person receipt prints $460.00 each"></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>Full demo (MP4)</strong></a> · 23.3 seconds · 1024 × 1024 · <a href="examples/media/states.png">Key states</a> · <a href="examples/media/preview.png">Demo page</a>
</p>

A React + TypeScript component with no runtime dependencies beyond React. Everything is DOM, CSS transitions and inline SVG: the dispenser head, the zigzag receipt paper, the five hand-drawn avatars, and the odometer digits. The demo page autoplays the measured reference timeline; press anything at any time to take over.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:5173`. Add `?noauto` (or `?auto=0`) to start idle and only drive it by hand. `/?stage=1` renders the replica stage alone, filling the viewport at 702 design px scaled to the viewport width, for frame-by-frame comparison with the reference recording; add `&auto=0` there to disable autoplay and drive it through `window.__stc.toggle(id) / select(ids) / split() / editSplit() / editAmount(bool) / setAmount(cents) / reset() / state()`.

`npm run build` type-checks and builds `dist/`. The [Pages workflow](.github/workflows/pages.yml) publishes it on pushes to `main`.

## Use the component

Copy `src/components/split-the-check/` into your project and render it. The folder is self-contained: its only style entry is `SplitTheCheck.css` (imported by the component), including the three bundled WOFF2 fonts in `fonts/` and their `@font-face` rules.

```tsx
import { SplitTheCheck } from './components/split-the-check';

<SplitTheCheck
  amount={200}
  onSplit={({ totalCents, shares }) => console.log(totalCents, shares)}
  onEditSplit={() => console.log('back to selection')}
/>;
```

| Prop | Default | Description |
| --- | --- | --- |
| `people` | You, Maya, Leo, Sam, Jo | People in the split. Ids matching `you/maya/leo/sam/jo` use the built-in character art; other ids fall back to a colored initial tile. `SplitPerson` is `{ id, name, avatar?, color? }`. |
| `amount` | `200` | Initial total in dollars. Changing the prop resets the total (and cancels editing). |
| `currency` | `"$"` | Symbol shown before every amount. |
| `onSplit` | – | Called when **Split bill** is pressed, with `{ totalCents, shares: { person, cents }[] }`. Shares use cumulative rounding so the cents add up exactly to the total. |
| `onEditSplit` | – | Called when **Edit split** returns to selection. |
| `onChange` | – | Called when the total or the selected people change. |
| `autoplay` | `false` | Loop the measured reference timeline (2.35 s Maya, 2.8 s Leo, 3.15 s Sam, 3.85 s Jo, 4.85 s Sam, 5.2 s Jo, 6.5 s split, 8.1 s edit, 9 s Maya, 9.5 s Leo, 10 s split, 12.85 s edit, 14.5 s edit total, 15.2 s type 2300, 18.15 s commit, 20.1 s split; loop 22.4 s). |
| `onUserInteract` | – | Fired on any real pointer or typing interaction; the demo page uses it to turn autoplay off. |
| `ref` | – | Imperative handle: `toggle(id)`, `select(ids)`, `split()`, `editSplit()`, `editAmount(bool)`, `setAmount(cents)`, `reset()`, `state()`. |
| `className` / `style` | – | Applied to the 376 px wide root. |

The component renders at a fixed 376 × 415 design px (the reference's 702 × 702 stage at half scale; receipt height varies from 379 to 459 px as rows are added). Its container centers it; the demo's replica mode scales the whole stage with `transform: scale(100vw / 702)`.

Typography follows the reference: Inter Tight 700 for the title and the large total, Inter 500–600 for labels, names and buttons, and Roboto Mono 700 for the money digits (`$40.00`, `$66.67`). All three are bundled in the component folder under the SIL Open Font License; see `public/licenses/`.

## Interaction

- **Tap a person** to toggle them. Excluded tiles drop 4 px and shrink to 96.5%. The badge swaps in two beats: the dark check spins and fades out (130 ms), then the white `+` springs in after a 140 ms delay, while the disc itself flips from ink to white. The share rolls in 340 ms and the cents always reconcile: $200 between You, Sam and Jo reads `$66.67 / $66.66 / $66.67`.
- **Split bill** is disabled (grey) until at least two people are included. Pressing it starts the 500 ms morph: avatars fly from the 56 px row tiles into 29 px receipt rows (a FLIP transform driven by measured rects) with their check badges riding along and fading off as they shrink (no extra badge scaling), the receipt layer fades and rises in, the paper height and vertical centering glide on the same curve, the LED turns green and the button crossfades to the white **Edit split**.
- **Edit split** plays the morph backwards: the receipt text fades out, the selection labels, **You pay** row and divider fade in, the avatars glide back to the row (420 ms, no overshoot) and their check badges (ring compensated for the flight scale) fade in attached to the tile before it lands, people who were excluded fade and settle into their slots, the LED returns to yellow and the button crossfades to dark **Split bill**.
- **Transitions are interruptible.** While the avatars are flying back, tap any flying avatar to toggle that person on the spot (its tile shifts, the badge swaps and the share re-rolls in place), or press **Split bill** again to reverse the flight: the avatars relaunch from their current mid-air rectangles toward the receipt rows. Pressing **Edit split** during the forward flight does the same in reverse. Nothing is blocked for the duration of a morph.
- **Click the total or the pencil** to edit it inline: an orange 2.5 px focus ring wraps the number, every valid keystroke recalculates the split, and Enter, Escape or blur commits it with two decimals.
- **Keyboard**: tiles, the total, the pencil and the receipt button are real buttons with labels; Enter/Space toggle, the total field takes digits and one decimal point.

## License

The project uses the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). Inter, Inter Tight and Roboto Mono are bundled under the [SIL Open Font License 1.1](public/licenses/).
