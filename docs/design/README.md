# Design references

> Visual references for `docs/STYLE.md`. **Not production code** and not shipped with the app.
> Open the `.html` files in a browser (they need an internet connection for the font and icons).
> If a reference and STYLE.md disagree, **STYLE.md wins**.

| File | Shows | Use it for |
|---|---|---|
| `style-guide.html` | Color tokens, typography sizes, components (team pills, round badges, 18+ pill, action buttons, timer ring, buttons, card stack, review rows), background pattern (default + team tints + alternatives), logo in all sizes | Building `tokens.css`, components and the final assets |
| `play-screen-prototype.html` | A full turn: Ready screen → 3-2-1 → 30 s swipe turn with sounds and vibration → review with untick → Confirm. Works with touch, mouse and ← / → keys | The feel of `useSwipeCard`, `CardStack`, `TimerRing`, the sounds and the review screen |

## Assets Claude Code must produce from these references

| Asset | Where | Milestone | Spec |
|---|---|---|---|
| `tokens.css` with every value from STYLE §2–§4 and §6 | `src/styles/tokens.css` | M3 (done, pulled forward from M5) | STYLE §2–§6 |
| Floating cards background: seamless SVG tile ≈ 240 × 240 px, card outlines only, used as CSS `mask-image` | `src/assets/backgrounds/floating-cards.svg` | M3 (done, pulled forward from M5) | STYLE §4.1 |
| Logo masters: full, simplified, mini. Plain SVG with **the "3" converted to paths** (so it doesn't depend on the font) and the round icons copied from Tabler's outline SVGs (`messages`, `message`, `hand-stop`, `check`) | `public/logo-full.svg`, `public/logo-simple.svg`, `public/logo-mini.svg` | M7 | STYLE §9 |
| App icons exported from the masters on a `#F6EEF0` background: 512 (full), 192 (simplified), maskable 512 (full, with safe-zone padding), Apple touch 180 (simplified), favicon 32 (mini) + favicon SVG | `public/icons/` | M7 | STYLE §9, TECHNICAL §8.1 |
| Generated sounds (notes, waveform, length, volume) matching the prototype | `src/config/sounds.config.ts` | M4 (done) | STYLE §7 |

The prototype's sound recipes, swipe thresholds and timings are a good starting point, but **the final values live in `src/config/`**, not copied from this page.

## Licences
- Patrick Hand: SIL Open Font License (free, including commercial use).
- Tabler Icons: MIT. Copying their SVG paths into the logo is allowed; keep a credit line in the README.
