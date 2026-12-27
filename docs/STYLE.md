# Three Rounds — Style Specification

> Status: **v1.0 — ready for implementation**.
> Audience: the developer (human) and Claude Code. This file is the source of truth for *how the game looks, moves and sounds*.
> Companion docs: `docs/GAMEPLAY.md` (what the game does), `docs/TECHNICAL.md` (how it's built).
> Every color, size, duration and sound listed here lives in `src/styles/tokens.css` or `src/config/`, never hard-coded in components.
> Visual references (a style guide and a playable prototype) are in `docs/design/`. If they disagree with this file, **this file wins**; gameplay decisions (`docs/GAMEPLAY.md`) win over both.

---

## 1. Direction: "Grown-up pastel"

Soft, warm and playful, but **not childish**: the game also offers adult (+18) card packs, so it should feel like a stylish party game for grown-ups, not a cartoon for kids. Think of a nicely designed card game box from an indie design studio.

Key traits:
- **Dusty pastels:** muted lavender, blush, sage and terracotta instead of bright candy colors.
- **Thin ink outlines** (1.5 px, deep aubergine) instead of thick cartoon borders.
- **Soft hard-shadow:** a solid offset shadow in a pale lilac tint (not black) under cards and buttons, so they still feel like physical pieces.
- **Handwritten font** (Patrick Hand) for a warm, personal, "written on a card" feel.
- **Card stack:** the current card sits on a slightly rotated pile in lilac and blush.
- **A faint background pattern** on every screen (§4.1). No bright confetti or sparkles, except the game-end celebration and the small sage burst of a guessed card (§5.2).
- **Color = meaning:** each team has its own color *and* icon; Guessed and Skip each have a fixed color used everywhere.

Defaults:
- **One fixed light theme** in v1. All colors are CSS variables, so a dark theme later means writing one more set of values.
- **Plain CSS + CSS variables**, `<style scoped>` in components. No Tailwind.
- **Medium motion** (§6).

---

## 2. Colors

All pairs used for text were checked against WCAG AA (ratios in brackets).

### 2.1 Base
| Token | Hex | Use |
|---|---|---|
| `--color-ink` | `#3A3550` | Outlines, main text (10.2:1 on paper, 11.6:1 on card) |
| `--color-ink-muted` | `#6E6888` | Secondary text: pack name, hints (5.3:1 on card) |
| `--color-paper` | `#F6EEF0` | Screen background (dusty blush) |
| `--color-card` | `#FFFFFF` | Cards, panels, inputs |
| `--color-stack-1` | `#ECE8F4` | Card under the top card (lilac) |
| `--color-stack-2` | `#F3E1E7` | Second card under (blush) |
| `--color-shadow` | `#D9D3E8` | Soft hard-shadow under cards and buttons |
| `--color-pattern` | `#DCCFE2` | Background pattern lines (1.3:1 on paper: faint on purpose) |
| `--color-track` | `#E6E0EE` | Empty part of the timer ring |

### 2.2 Actions
| Token | Hex | Use |
|---|---|---|
| `--color-guessed` | `#4E8C76` | Guessed button, "Guessed" stamp, ✓ in review (white icon 3.9:1, OK for icons) |
| `--color-skip` | `#F1D3DC` | Skip button, "Skip" stamp (ink on it 8.4:1) |
| `--color-danger` | `#B5443B` | Timer ring and number in the last 5 s, "End game" confirm |

### 2.3 Teams (confirmed)
Each team is identified by **color + icon + name**, never by color alone (about 1 in 12 men has some color blindness). The two colors must never be a red/green pair.

| Team | Strong (white text on it) | Tint (ink text on it) | Icon |
|---|---|---|---|
| Team A | `#5B54A0` lavender (6.5:1) | `#CFCBE6` (7.4:1) | ★ star |
| Team B | `#A4573E` terracotta (5.2:1) | `#EBCFC4` (7.9:1) | ⚡ bolt |

### 2.4 Rounds
The round badge is a white pill with a 1.5 px ink outline, an icon and the rule:
| Round | Icon | Badge text |
|---|---|---|
| 1 | two speech bubbles (Tabler `messages`) | Round 1 · describe freely |
| 2 | one speech bubble (Tabler `message`) | Round 2 · one word only |
| 3 | raised hand (Tabler `hand-stop`) | Round 3 · mime only |

The same three icons are used in the logo (§9) and in the Tutorial, so players learn them.

### 2.5 Contrast rule
Text must reach **4.5:1** against its background (WCAG AA), or 3:1 for big text (≥ 24 px) and icons. Claude Code checks every new color pair with a contrast checker before adding it to `tokens.css`.

---

## 3. Typography

- **Font: Patrick Hand** (handwritten, free under the Open Font License), self-hosted with `@fontsource/patrick-hand` so it works offline. Fallback: `system-ui, sans-serif`.
- **One weight only (400).** Patrick Hand has no bold, so hierarchy comes from **size and color**, never from bold. Never let the browser fake a bold (`font-synthesis: none`).
- **Readability check (required):** in the first playable build, test the card word on a real phone held at arm's length by someone across a table, in rounds 1–3. If it reads poorly, keep Patrick Hand for everything else and switch **only the card word** to **Nunito** (a calm rounded font). That's a one-line change in `tokens.css` (`--font-card-family`).
- **Language rule:** Patrick Hand covers Latin letters (English, Italian, Spanish, French, German…). Before adding a language with other letters (e.g. Cyrillic or Greek), add a fallback font for it.

Font sizes are written in `rem` (1 rem = 16 px at the phone's default text size), so they grow when a player has set larger text in the browser. The px values below are the sizes at the default.

| Token | Value | Use |
|---|---|---|
| `--font-family` | `'Patrick Hand', system-ui, sans-serif` | Everything |
| `--font-card-family` | `var(--font-family)` | The card word (switch here to Nunito if needed) |
| `--font-card-max` / `--font-card-min` | 40 px → 26 px (auto-fit) | The word on the card |
| `--font-countdown` | 120 px | The 3-2-1 number, on the face-down top card |
| `--font-hero` | 48 px | "Three Rounds" on Home (until the logo arrives in M7) |
| `--font-title` | 32 px | Screen titles ("Round 2", "Team A wins!") |
| `--font-heading` | 24 px | Section headings inside a sheet (the Tutorial), the tagline on Home |
| `--font-timer` | 22 px | Timer number |
| `--font-button` | 18 px | Button labels |
| `--font-body` | 18 px | Normal text (handwritten fonts look smaller, so body is 18, not 16) |
| `--font-small` | 16 px | Badges, pack name, labels under round buttons. Never smaller. 16 px (1 rem) rather than 15, as in the design references: Patrick Hand reads small, and 1 rem is the browser's default size |

**Card word fitting:** the word is as big as possible, from 40 px down to 26 px, up to 3 lines. It's **never cut off** with "…". Long names wrap at spaces. Implemented once in a `FitText` component.

---

## 4. Shapes, spacing, layout

| Token | Value | Use |
|---|---|---|
| `--border` | 1.5 px solid ink | Cards, buttons, badges, inputs |
| `--radius-card` | 22 px | Cards |
| `--radius-button` | 14 px | Rectangular buttons |
| `--radius-pill` | 999 px | Team pills, badges, chips |
| `--shadow-soft` | `0 4px 0 var(--color-shadow)` | Cards and buttons at rest |
| `--size-action` | 48 px | Round Skip / Guessed buttons |
| `--size-tap` | 48 px | Minimum tap target |
| `--size-timer` | 2.5 × `--font-timer` (≈ 55 px) | Timer ring: sized from its number, so it grows with it |
| `--size-tick` | 32 px | Round ✓ toggle in the review |
| `--size-undo` | smaller than `--size-action` (value in `tokens.css`) | The quiet Undo button (§5.1); its tap target is still `--size-tap` |
| `--size-icon` | 1.2 em | Icons next to text, sized from the text |
| `--space-edge` | 24 px | Extra side margin of the card stack (§5.3) |
| `--opacity-disabled` / `--opacity-muted` | 0.45 / 0.75 | Disabled controls / secondary text inside a chip |
| `--space-xs … --space-xl` | 4 / 8 / 16 / 24 / 32 px | All spacing |

- **Buttons:** at rest they have the soft shadow; when pressed they move down 3 px and the shadow disappears.
- **Tap targets:** at least 48×48 px everywhere.
- **Layout:** one column, max width 480 px, centred on bigger screens.
- Main actions always in the **bottom third** (thumb zone). Nothing important in the top 60 px on phones with a notch (`env(safe-area-inset-top)`).
- Uses `100dvh`; no page scroll during a turn.

### 4.1 Background pattern: Floating cards
Default: **Floating cards**, faint outlines of scattered, tilted cards on the paper background. It's on theme and quiet.
Alternatives kept in reserve (can replace the default later by swapping one file): **Soft blobs** (large organic shapes), **Notebook dots** (dotted-paper grid), **Doodles** (thin hand-drawn bubbles, squiggles, "?" marks).

Rules:
- **Low contrast:** pattern lines use `--color-pattern` (≈ 1.3:1 against the paper), so they never compete with the card or the text.
- **Text placement:** body text and small text always sit on a card, panel or pill. Only large titles (≥ 24 px) may sit directly on the background.
- **One small static SVG** (`src/assets/backgrounds/floating-cards.svg`, a few KB, seamless tile ≈ 240 × 240 px, card outlines 1.3 px, rotated between −35° and +35°, none cut awkwardly at the tile edges).
- **How it's colored:** the SVG is used as a CSS **`mask-image`** on a full-screen layer whose `background-color` is `var(--color-pattern)`. That way the same file can be recolored with a CSS variable (a CSS variable can't change the colors inside an SVG used as a normal background image).
- **Ready and Game end screens:** the background becomes the team tint and the pattern color becomes a slightly darker shade of it (Team A `#B9B3DA` on `#CFCBE6`, Team B `#DDB8AA` on `#EBCFC4`, both ≈ 1.25:1).
- **No animation** (saves battery, keeps focus on the card).

---

## 5. Play screen and swipe interaction

### 5.1 Layout (top to bottom)
1. Team pill (team strong color, white text, icon, "Team A · P2") on the left; **timer** on the right: white circle with a thin ring in the team's strong color that empties as time runs out, number inside.
2. Round badge on the left. On the right, under the timer, the **Undo** button, only for a moment after each Guessed or Skip (GAMEPLAY §4.3): a white circle a little smaller than Skip / Guessed (`--size-undo`), with a muted ink "back" arrow (Tabler `arrow-back-up`) and, as on the timer, a pale track ring (`--color-track`) with a muted ink ring on it that empties until it goes. Quiet on purpose: no ink outline, no shadow, no label. It pops in a little and fades out; when pressed it moves down like the other round buttons. Its place stays reserved, so nothing moves. It's at the top, away from the thumb that swipes, so it's not hit by mistake.
3. **Card stack** fills the free space, as big as possible: white top card, lilac and blush cards underneath (rotated −5° and +2.5°). Pack name small at the bottom of the card. During the 3-2-1 the top card lies face down (lilac) with the big countdown number on it.
4. Button row: **Skip** on the left (48 px rose circle, ← arrow) and **Guessed** on the right (48 px sage circle, ✓), each with a small label under it. Undo is not in this row (item 2).

### 5.2 Swipe
| Gesture | Result |
|---|---|
| Drag card **right** | **Guessed** |
| Drag card **left** | **Skip** |
| Tap Guessed / Skip buttons | Same as swiping (always available) |
| Keyboard → / ← (desktop) | Same as swiping |

- The card follows the finger and rotates slightly (1° per 14 px). A "Guessed" stamp (sage, tilted) fades in on the left as you drag right; a "Skip" stamp (rose with ink text) on the right as you drag left.
- **Commit** when the card is dragged past **35% of its width** or flicked fast (speed > 0.5 px/ms). Otherwise it springs back.
- On commit: the card flies off screen (250 ms), sound + vibration play, the next card scales in from the stack (180 ms).
- **Input is locked during the animation**, so a double swipe can't count twice.
- **Juicy, not noisy:** every swipe should feel satisfying, with physical motion and sound rather than visual clutter.
  - The card below **straightens up and rises** as the top card is dragged away: it's next.
  - On commit the stamp **slams in** (lands from a bigger size with a bounce) on the flying card.
  - The next card **springs up** from the pile with a small overshoot; a card released too early springs back with a bounce.
  - **Guessed** also bursts a dozen small sage dots and rings from the side the card flies to, a **"+1"** floats up from the team pill in the team color, and the pill gives a small bump.
  - The Guessed chime **rises with the streak** of guesses in a row (§7).
  - Skip refused on the last card (button or ← key): the card gives a short "no" shake.
  - **Undo**: the card flies back in from the side it left, the way it went, and lands on top; input is locked until it has landed. A guessed card's point goes quietly (no "−1").
- The buttons and the keys make the card fly exactly like a swipe, so every action looks and sounds the same.
- Mostly vertical drags are ignored (so a shaky hand during mime does nothing).
- All thresholds live in `src/config/swipe.config.ts`.

### 5.3 Making swipe work in a phone browser
| Risk | Solution |
|---|---|
| iPhone Safari uses an edge swipe for Back/Forward | The card keeps ≥ 24 px away from the screen edges (the page margin plus `--space-edge`, ≈ 40 px), so swipes start on the card. Installed as a PWA (standalone), there is no browser swipe at all |
| Pull-to-refresh or page scroll while dragging | `touch-action: none` on the card, `overscroll-behavior: none` on the page |
| A card flying past the screen's side makes the page wider, and the phone zooms out for a moment | `overflow-x: clip` on `html` and `body`: the flying card is cut at the screen's edge |
| Accidental swipes while miming in round 3 | Threshold + vertical-drag filter; Undo right away, or a wrong Guessed is removed in the review |
| Some people find swiping awkward | Buttons always visible and equivalent; Practice mode to learn |

### 5.4 Practice mode look
It looks like a real game: the same Play screen and components (no copy of the code), full screen on the paper background, sliding up over the screen it was opened from. The differences:
- A ribbon pill "Practice · nothing counts" where the team pill is.
- No timer; instead live counters "✓ 4 · ← 2" in a pill where the timer is.
- The swipe hint "Swipe right = guessed · left = skip" where the round badge is (on the left), and the Undo button under the counters, as in a game.
- On the first card, a looping hint animation: a hand icon drags the card a little right (the "Guessed" stamp shows) then left ("Skip"). It disappears after the first swipe or button tap.
- One way out: a **Stop practice** button at the very bottom. No Reset.

---

## 6. Motion

Medium level: physical where it gives feedback, calm elsewhere.

| Moment | Animation | Duration |
|---|---|---|
| Swipe commit | Card flies out with rotation, its stamp slams in | 250 ms |
| Next card | Scales in from 94%, a little past full size, then settles | 180 ms |
| Released too early | Springs back to the middle with a bounce | 320 ms |
| Guessed burst | Sage dots and rings fly out and fade | 650 ms |
| "+1" pop | Floats up from the team pill and fades; the pill bumps | 700 ms |
| Skip refused | Short "no" shake | 300 ms |
| Undo | The card flies back in from the side it left (a fade with Reduce motion); the Undo button pops in from a little smaller (only a fade with Reduce motion) and fades out, and its ring empties in the Undo time (`UNDO_WINDOW_MS`) | Same as the swipe commit |
| Button press | Moves down 3 px, shadow disappears | 80 ms |
| 3-2-1 countdown | Big number fades and scales in (1.3 → 1) | 1 s each |
| Last 5 seconds | Timer ring and number turn danger red, gentle pulse each second | — |
| Time up | The review slides up with a small bounce (the Play screen leaves at once, so no card of the next turn is seen) | 400 ms |
| Screen change | Fade + small slide | 200 ms |
| Round end | Scores count up | 600 ms |
| Game end | Short confetti burst in the winner's colors (pastel, not rainbow) | 1.5 s |
| Practice hint | Hand drags card right, then left, loops | 2.4 s loop |

- All durations are tokens (`--dur-fast`, `--dur-base`, `--dur-slow`…), except the swipe's (flight, next card, spring back, burst, "+1", shake): JavaScript needs them to lock input and tidy up, so they live in `src/config/swipe.config.ts` and `CardStack` hands them to CSS.
- Screen change: only the new screen animates; the old one goes at once, so nothing waits (the 3-2-1 keeps its full time).
- If the phone has **"Reduce motion"** turned on (`prefers-reduced-motion`), flights and confetti are replaced by quick fades. Swiping still works.
- Only `transform` and `opacity` are animated (smooth on cheap phones).

---

## 7. Sound and vibration

Sounds tell the other players what's happening without looking at the screen. Soft and warm in tone (rounded sine/triangle waves, short), never harsh arcade beeps.

| Event | Sound | Vibration (Android) |
|---|---|---|
| Guessed | Bright two-note chime going up; each guess in a row (no Skip in between) plays it 2 semitones higher, up to 7 steps, so the table hears the streak | 30 ms |
| Skip | Soft short "whoop" going down | 15 ms |
| Countdown 3-2-1 | Three soft beeps, the last one higher | — |
| Last 5 seconds | Soft tick each second | — |
| Time up | Low double tone (clear but not a harsh buzzer) | 300 ms |
| Undo | Two soft notes stepping down, like rewinding | — |
| Review: untick (or tick again) a card | Small "pop" | — |
| Secret mode on | Quick four-note run upwards (a soft tick for each of the last taps before it) | 60 ms |
| Round end | Short three-note phrase | — |
| Game end | Short melody | — |

- **Source: generated in code** with the Web Audio API. No audio files, no licences, tiny, works offline. Can be swapped later for recorded CC0 sound files by changing only `feedback.service.ts`.
- Practice mode plays the same Guessed / Skip sounds, so players learn them.
- One global **Sound on/off** toggle (in the menu, saved in settings). Default: on.
- Phones play web sounds only after a tap: the first tap anywhere in the app (in practice New game, Continue or Tutorial) starts them, so the 3-2-1 and the timer can play on their own later. If the phone stops them again (an iPhone does after a call or an app switch), the next tap starts them again.
- iPhone: the silent switch may mute web sounds. The Ready screen shows a small hint "Sound off? Check your phone's silent mode" the first time.
- iPhone has no vibration for websites; sound carries all the feedback there.

---

## 8. Other screens

| Screen | Look |
|---|---|
| Home | Full logo + "Three Rounds" in a large size. Under it, for newcomers, what the game is: a one-sentence tagline with the number of players (`--font-heading`), and a small white pill with the idea in a few words (just one phone, the three rounds). While the name is tapped for secret mode (GAMEPLAY §3.2), this pill turns blush and shows the countdown and the result, so nothing on the screen moves. If a saved game exists, **Continue game** is the main (filled) button and **New game** is secondary; otherwise New game is the main button. Then **Tutorial** (secondary button) and **Settings** (small underlined link on a white pill, §4.1). No Exit button on the web (GAMEPLAY §9). First launch: a note-style bubble "New here? Start with the Tutorial" above the buttons (blush, slightly tilted like a sticky note). Update banner (PWA) as a small card at the top, Home only |
| Setup | White panels on paper: Teams (team pill, name field + player stepper − 2 +), Packs (toggle chips with card count; adult packs in a separate collapsed group behind a "Show the 18+ packs" button, each chip with the "18+" pill, see GAMEPLAY §3.1), then Cards below the packs, which limit it: a slider (thin outlined track filled in ink up to a white round knob with the soft shadow, 48 px tall to touch) with the number in `--font-heading` next to the panel heading and the two ends written small under it. No card-language choice for now (TECHNICAL §6). "Try the controls" link. Start button sticky at the bottom |
| Ready | **The whole screen takes the team's tint** (§4.1), so everyone sees whose turn it is from across the room. "Team B starts!" on the first turn, the team pill, a large "Clue-giver: Player 2", round badge, rule in one line, cards left, the two teams' scores side by side, "18+" pill if relevant, big Start. ☰ menu top right. Above Start, small white pills: "Swipe right = guessed · left = skip" and, the very first time (with sound on), "Sound off? Check your phone's silent mode" (§7) |
| Play | §5 |
| Paused | Paper background, card face down (lilac back) with the timer ring on it showing the remaining time, the time left in words, big Continue |
| Review | Title **"End of turn"** (never "Time's up!": that is the commercial game's name). "+7" in the team color, a one-line hint, the turn's cards as small white rows with a round ✓ toggle (sage when counted; gray and struck through when not). Below them, when time ran out: a white panel with one line ("Time ran out on this card…") and that card face down (a lilac row with an eye icon, "Clue-giver only: tap to see"); a tap turns it into the card's row, its tick empty (white, no ✗, not struck through: not counted *yet*) until it is ticked. Confirm button sticky at the bottom. It is its own screen (the `turnSummary` phase); from M5 it slides up like a sheet |
| Round end | "End of round 1", two team columns with round points and total, scores counting up, the next round's badge and rule, Next |
| Game end | Winner's tint fills the screen, the winner's team pill and "Team A wins!" (or "Draw!" on paper), pastel confetti, score table (a column per round, headed by the round's icon), Play again (main) / Home |
| Overlays | Tutorial, Settings, Menu: a white sheet sliding up from the bottom over a dimmed screen (ink at 40% opacity), rounded top corners 22 px, a clear close (✕) button; a long one scrolls inside, its bottom buttons stay in view. The Tutorial's sections are divided by thin ink lines, each headed in `--font-heading` (24 px, under the sheet's 32 px title) with a small round lilac icon; the rounds show their badges with the rule under each, the two rules players break most ("never the card's words", "keep unguessed words secret") sit on blush notes, and Guessed / Skip use the round button colors. It ends with **Try the controls** (only when opened from Home) and **Back**, Settings with **Done**. Settings uses on/off switches (ink when on). Practice is full screen, like the Play screen (§5.4). Confirm dialogs: a centred white card, the safe choice on the left, the destructive choice on the right in `--color-danger` |

**Adult content marker:** adult packs show a small "18+" pill (ink outline, white, no red, no warning icons) on their chip in setup and on their switch in Settings (in a separate "18+ packs" group), and the same pill on the Ready screen while an adult pack is in play. It's discreet, not alarming.

**Icons:** Tabler Icons (free, MIT licence) via `@tabler/icons-vue`, outline style, imported one by one.

---

## 9. App icon and logo: "Rounds + swipe"

Minimalist, in the palette above: ink outlines, lilac / blush / white cards fanned left to right, "3" in Patrick Hand on the front card, which is tilted right as if mid-swipe and carries a sage ✓ stamp.

The logo exists in **three versions**, so it stays clear at every size. The overall shape (fan of cards, tilted "3", green dot) is the same, so it's recognisable everywhere.

| Version | Used at | Content |
|---|---|---|
| **Full** | ≥ 96 px: Home screen of the app, splash/loading screen, 512 px PWA icon, README | Three cards; back cards show the round 1 and round 2 icons (§2.4), front card shows "3", the round 3 hand in its corner and the ✓ stamp. Outlines 2 px at 120 px |
| **Simplified** | 40–95 px: phone home-screen icon (≈ 60 px on device), 192 px PWA icon, Apple touch icon 180 px | Same three cards **without the round icons**, thicker outlines (≈ 3.5 px at 120 px), bigger "3" and ✓ stamp |
| **Mini** | ≤ 32 px: browser tab favicon | Front card only: "3" + ✓ stamp, very thick outline |

- Icon tiles use the plain `--color-paper` background (no pattern: patterns turn into noise at icon size).
- Masters are SVG files in `public/` (`logo-full.svg`, `logo-simple.svg`, `logo-mini.svg`); PNG sizes are exported from them.
- Exports needed: PWA icons 192 (simplified) and 512 px (full), a maskable 512 px version with extra padding, Apple touch icon 180 px (simplified), favicon SVG + 32 px PNG (mini).

---

## 10. Decisions log

| # | Topic | Decision | Status |
|---|---|---|---|
| 1 | Look | Grown-up pastel (based on Candy pastel, less cartoon, adult-friendly) | Confirmed |
| 2 | Font | Patrick Hand; card word switches to Nunito only if the readability test fails | Confirmed |
| 3 | Swipe direction | Right = Guessed, Left = Skip | Confirmed |
| 4 | Action buttons | 48 px circles with labels, Skip left, Guessed right. Undo apart: small and quiet, under the timer, only for a moment after each action (was: no Undo) | Confirmed |
| 5 | Team colors and icons | A: lavender ★ · B: terracotta ⚡ | Confirmed |
| 6 | Background | Floating cards (alternatives in reserve: blobs, dots, doodles) | Confirmed |
| 7 | App icon / logo | "Rounds + swipe" in three versions: full, simplified, mini (§9) | Confirmed |
| 8 | Round icons | `messages`, `message`, `hand-stop`, shared with the logo | Confirmed |
| 9 | Adult content marker | Discreet "18+" pill | Default |
| 10 | Practice mode look | Looks like a real game, one way out (Stop practice), no Reset (§5.4) | Confirmed |
| 11 | Theme | One fixed light theme in v1 | Default |
| 12 | CSS approach | Plain CSS + variables | Default |
| 13 | Motion level | Medium (§6), respects Reduce motion | Default |
| 14 | Sounds | Generated in code (Web Audio), soft tone, toggle in menu | Default |
| 15 | Swipe feel | Juicy: pile rises, stamp slams in, springy next card, sage burst, "+1" pop, rising chime streak (§5.2) | Confirmed |

"Default" = decided by the spec, can be changed at any time without affecting other decisions.
