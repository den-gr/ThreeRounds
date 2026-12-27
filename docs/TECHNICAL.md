# Three Rounds — Technical Specification

> Status: **v1.0 — ready for implementation**.
> Audience: the developer (human) and Claude Code. This file is the source of truth for *how* the app is built.
> Companion docs: `docs/GAMEPLAY.md` (what the game does), `docs/STYLE.md` (how it looks, moves and sounds), `docs/ARCHITECTURE.md` (living map of the files), `docs/CONTENT.md` (adding packs and languages).
> If two docs disagree, stop and ask; then fix the doc that is wrong in the same change.

---

## 1. Project summary

| Item | Decision |
|---|---|
| Name | **Three Rounds** (an original party game inspired by the "guess the word in three rounds" format) |
| Type | Static single-page web app (SPA), pass-and-play on **one device** |
| Primary target | Mobile phone browsers (iOS Safari, Android Chrome), portrait orientation |
| Secondary target | Desktop browsers (must work, not optimized) |
| Hosting | GitHub Pages (free), **public** repository |
| Backend | **None.** No server, no accounts, no analytics, no ads, no monetization |
| Persistence | Browser `localStorage` only |
| Installable | Yes: **PWA**, works offline once loaded (§8.1) |
| Languages | English first; UI languages and card packs are **modular** and added as plain files (§6) |
| Future | Possible wrap as a native app (Capacitor), see §11 |

### Legal note
"Time's Up!" is a registered trademark of its publisher. To stay safe:
- Never use the name "Time's Up", its logo, its card art or its **card word lists** in the code, the repo name, or the README.
- All card packs in this repo are written by us or taken from public-domain / freely-licensed sources.
- Game *mechanics* are not copyrightable; names, art and card texts are.
- The repo is public and licensed under **AGPL-3.0** (`LICENSE`): anyone may use and change the code, but whoever hosts a modified version must publish its source under the same licence. Card packs are covered by the same licence.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript** (strict mode) | Catches errors early; Claude Code writes better TS than loose JS |
| UI framework | **Vue 3** with `<script setup>` + Composition API | Simple, small, good docs |
| Build tool | **Vite** | Official Vue tooling. See §2.1 |
| State | **Pinia** | Official Vue store; easy to persist |
| Routing | **None (no vue-router)** | See §5. The current screen is derived from the game state |
| i18n | **Small custom typed helper** (no library) | ~40 lines, fully typed keys; see §6.1 |
| PWA | **vite-plugin-pwa** | Manifest + offline cache with almost no code |
| Tests | **Vitest** | Same config as Vite; used for game logic and content validation |
| Lint / format | **ESLint** + **Prettier** | Consistent code, auto-fixed on save in VS Code |
| Package manager | **npm** | Ships with Node, nothing extra to learn |
| Node.js | Current LTS release | Pin it in `.nvmrc` |
| Font | **`@fontsource/patrick-hand`** (+ `@fontsource/nunito` only if the card readability test fails, STYLE §3) | Self-hosted, works offline |
| Icons | **`@tabler/icons-vue`** | Per-icon imports, small bundle |
| Gestures | **Custom `useSwipeCard` composable** with Pointer Events | ~80 lines, full control of thresholds; no gesture library |
| Sounds | **Web Audio API**, generated in code | No audio files or licences (STYLE §7) |

Deliberately **not** used (keep it simple): vue-router, vue-i18n, Nuxt, UI component libraries, Tailwind or other CSS frameworks, gesture libraries, animation libraries, any backend/BaaS (Firebase, Supabase…).

### 2.1 What Vite is (short primer)

You don't "use" Vite much directly; it works in the background:

- **`npm run dev`** → starts a local server (e.g. `http://localhost:5173`). Every time you save a file the browser updates instantly (hot reload). To test on your phone, run `npm run dev -- --host` and open the shown network URL on a phone on the same Wi-Fi.
- **`npm run build`** → type-checks and compiles everything into a `dist/` folder of plain HTML/CSS/JS. **That folder is what GitHub Pages serves.**
- **`npm run preview`** → serves the built `dist/` locally, to check the production build (and the PWA/offline behaviour, which is off in dev) before deploying.
- The only Vite file you'll touch is `vite.config.ts` (to set `base`, see §10, and the PWA plugin options).

Project is scaffolded once with the official generator:
```bash
npm create vue@latest three-rounds
# answer: TypeScript ✔, Pinia ✔, Vitest ✔, ESLint ✔, Prettier ✔
#         Router ✘, JSX ✘, End-to-End ✘
# (non-interactive: npm create vue@latest -- --ts --pinia --vitest --eslint --prettier --bare three-rounds)
# Then removed from the generated project, to match this spec:
#   - Oxlint (the generator always adds it): one linter is enough, ESLint
#   - jsdom and @vue/test-utils: tests cover pure logic only (§9), they run in plain Node
# Kept from the generator: vite-plugin-vue-devtools (dev only, never in the build)
npm install -D vite-plugin-pwa
npm install @fontsource/patrick-hand @tabler/icons-vue
```

---

## 3. Core architecture principle

**Game logic is plain TypeScript, independent of Vue.**

```
 ┌───────────────┐   calls    ┌──────────────┐   uses   ┌───────────────────┐
 │  Vue screens  │ ─────────▶ │ Pinia stores │ ───────▶ │  core/ (pure TS)  │
 │ & components  │ ◀───────── │ game,settings│          │  rules, deck,     │
 └───────────────┘  reactive  └──────┬───────┘          │  scoring, timer   │
                                     │                  └───────────────────┘
                                     ▼
                              ┌──────────────┐
                              │ services/    │  storage, packs, wake lock, sound, vibration
                              └──────────────┘
```

Rules:
1. `src/core/` **never imports Vue, Pinia or browser APIs.** Pure functions: state in → new state out. Time is passed in as a number (`now`), never read inside `core/`. This makes it unit-testable and reusable in a future native app.
2. The **Pinia stores** are the only place that holds and changes state. Components never mutate state directly; they call store actions.
3. **Components are "dumb"**: they display data and emit user intents (`guessed`, `skipped`, `startTurn`).
4. Browser APIs (localStorage, Wake Lock, Audio, Vibration, History) are wrapped in `src/services/` so they can be swapped (e.g. Capacitor plugins) without touching the rest. Measuring the page only to draw it (element sizes, `ResizeObserver`, font loading in `FitText`) and the clock tick of `useCountdown` stay in the view layer: they are part of drawing and work the same inside a native wrapper.
5. **Content is data, not code**: card packs are JSON files, UI texts are dictionaries. Adding a language or a pack never requires changing logic.

---

## 4. Folder structure

```
three-rounds/
├── .github/
│   └── workflows/
│       └── deploy.yml            # Lint, test, build and deploy to GitHub Pages on push to main
├── .vscode/
│   ├── extensions.json           # Recommended extensions (Vue - Official, ESLint, Prettier)
│   └── settings.json             # Format on save
├── docs/
│   ├── TECHNICAL.md              # This file
│   ├── GAMEPLAY.md               # Game rules and flow
│   ├── STYLE.md                  # Visual design, motion, sound
│   ├── ARCHITECTURE.md           # Living map of every file and what it does (see §12)
│   └── CONTENT.md                # How to add a language or a card pack (see §6.4)
├── public/                       # Copied as-is to dist/
│   ├── logo-full.svg             # Logo masters (STYLE §9)
│   ├── logo-simple.svg
│   ├── logo-mini.svg             # Also used as favicon
│   └── icons/                    # PNG exports: 192, 512, maskable-512, apple-touch-180, favicon-32
├── src/
│   ├── main.ts                   # App entry point: creates Vue app, installs Pinia, loads fonts/styles, mounts
│   ├── App.vue                   # Root: shows the screen for the current phase + overlays
│   ├── config/                   # ALL constants and tunable values (no magic numbers elsewhere)
│   │   ├── app.config.ts         # APP_VERSION (from package.json, §10), back guard history key
│   │   ├── game.config.ts        # Turn duration, rounds, players/teams limits, card counts, countdown, Undo time, clock tick…
│   │   ├── storage.config.ts     # localStorage keys
│   │   ├── locales.config.ts     # Supported UI languages, default language
│   │   ├── swipe.config.ts       # Swipe distance/speed thresholds, animation timings
│   │   └── sounds.config.ts      # Definitions of the generated sounds (notes, lengths, volume) and vibration patterns
│   ├── packs/                    # Card packs: content only, no logic (see §6.2)
│   │   ├── en/
│   │   │   ├── movies.json
│   │   │   ├── famous-people.json
│   │   │   ├── animals.json
│   │   │   └── after-dark.json       # 18+ (adult: true)
│   │   └── it/
│   │       ├── movies.json           # Italian titles of the same films
│   │       ├── famous-people.json    # The other English packs in Italian, some cards
│   │       ├── animals.json          #   replaced by Italian ones (docs/CONTENT.md §2)
│   │       ├── after-dark.json       # 18+ (adult: true)
│   │       └── mangoh.json           # Italian only, secret: programming and university in Romagna
│   ├── i18n/                     # UI texts: every user-visible string lives here (see §6.1)
│   │   ├── index.ts              # t() helper, current locale, fallback to English, phone language match
│   │   └── locales/
│   │       ├── en.ts             # Source dictionary; other locales must match its keys
│   │       └── it.ts             # Italian
│   ├── core/                     # Pure TypeScript game engine (no Vue!)
│   │   ├── types.ts              # GameState, Team, Card, CardPack, PackInfo, GameSetup, Phase, TurnLogEntry…
│   │   ├── deck.ts               # Build deck from packs (dedupe, draw N), shuffle, next card, skip to back
│   │   ├── engine.ts             # State transitions (see §5.1)
│   │   ├── scoring.ts            # Scores per team per round from confirmed turn logs
│   │   ├── rotation.ts           # Which team and player number plays next
│   │   ├── random.ts             # Shuffle helper (Fisher–Yates), injectable random for tests
│   │   ├── setup.ts              # Setup rules: packs switched on, card counts, team names, default packs, can Start
│   │   ├── practice.ts           # Practice deck: loops forever, counts actions, leaves out the game's cards
│   │   ├── streak.ts             # Guesses in a row this turn (for the rising chime, never for points)
│   │   ├── undo.ts               # Undo: takes back the turn's last Guessed or Skip, for a moment after it
│   │   └── validation.ts         # Checks pack files and saved games (shared with the pack index plugin)
│   ├── stores/
│   │   ├── game.store.ts         # Pinia store: holds GameState + its setup, wraps core/, auto-saves
│   │   ├── savedGame.ts          # The game store's saved game: its shape, check and restore at start
│   │   └── settings.store.ts     # UI language, last packs/card count/teams, sound on/off, hint flags
│   ├── services/
│   │   ├── storage.service.ts    # load/save/clear with the app version check and error handling
│   │   ├── packs.service.ts      # Discover, validate and load card packs
│   │   ├── wakeLock.service.ts   # Keep screen on during a turn
│   │   ├── feedback.service.ts   # Sounds (generated with Web Audio API) and vibration
│   │   ├── pageVisibility.service.ts # Page goes to background (pause, §7.2) or comes back; reload (§7.1)
│   │   ├── backGuard.service.ts  # Intercepts the browser/Android back button during a game (§5.2)
│   │   └── language.service.ts   # The phone's languages (first start, §6) and the page's language
│   ├── composables/              # Reusable Vue logic
│   │   ├── useCountdown.ts       # Reactive countdown based on timestamps
│   │   ├── useGameFeedback.ts    # Plays the sound/vibration of each game change (guess, skip, time up…)
│   │   ├── useOverlays.ts        # App.vue's open overlays and dialogs, and what the Back button does
│   │   ├── usePractice.ts        # Practice: loads its cards, plays each action's sound
│   │   ├── useSetupForm.ts       # The Setup choices being edited, card count of the chosen packs, Start
│   │   └── useSwipeCard.ts       # Pointer-event drag, thresholds, commit/spring-back, keyboard arrows
│   ├── screens/                  # One component per game phase (full screen)
│   │   ├── HomeScreen.vue
│   │   ├── SetupScreen.vue
│   │   ├── TurnReadyScreen.vue
│   │   ├── TurnPlayScreen.vue
│   │   ├── TurnPausedScreen.vue
│   │   ├── TurnSummaryScreen.vue # The review (GAMEPLAY §5.1)
│   │   ├── RoundEndScreen.vue
│   │   └── GameEndScreen.vue
│   ├── overlays/                 # Shown on top of any screen; never change the game phase
│   │   ├── PracticeOverlay.vue   # Practice mode: reuses the Play components, never touches game state
│   │   ├── TutorialOverlay.vue   # Short rules + Back ("Try the controls" too, outside a game)
│   │   ├── SettingsOverlay.vue   # UI language, sound, card packs switched on/off
│   │   ├── GameMenu.vue          # ☰ menu (outside Play and Game end)
│   │   └── ConfirmDialog.vue     # Reusable "Are you sure?" dialog (end game, 18+, new game…)
│   ├── components/               # Small reusable UI pieces
│   │   ├── BottomSheet.vue       # The sheet sliding up for the menu, Tutorial and Settings
│   │   ├── ToggleSwitch.vue      # On/off switch with its label (Settings)
│   │   ├── AdultPill.vue         # The discreet "18+" marker
│   │   ├── PackLabel.vue         # A pack's name, "18+" pill and card count (Setup chips, Settings)
│   │   ├── CardStack.vue         # Pile + swipeable top card, the swiped cards flying off, Practice hint
│   │   ├── FlyingCard.vue        # The copy of a swiped card flying off, its stamp slamming in
│   │   ├── CardFace.vue          # A card's word, pack and Guessed/Skip stamps
│   │   ├── GuessBurst.vue        # Sage dots bursting from a guessed card
│   │   ├── ScorePop.vue          # "+1" floating up from the team pill
│   │   ├── ReviewCardRow.vue     # One card of the review with its round tick
│   │   ├── UndoButton.vue        # The quiet Undo under the timer, its ring emptying
│   │   ├── FitText.vue           # Card word auto-fit (STYLE §3)
│   │   ├── TimerRing.vue
│   │   ├── TeamPill.vue
│   │   ├── RoundBadge.vue
│   │   ├── ActionButtons.vue     # Skip / Guessed round buttons
│   │   ├── ScoreBoard.vue        # Game end table: a column per round
│   │   ├── TeamScores.vue        # Two team columns (Ready, Round end)
│   │   ├── TeamFields.vue        # One team in Setup: name field + player stepper
│   │   ├── ChoiceChip.vue        # Toggle chip for choices (Setup packs, Settings language)
│   │   ├── RangeSlider.vue       # Slider for a number with its ends (Setup: number of cards)
│   │   ├── BaseButton.vue
│   │   └── gameDisplay.ts        # Team icons and round icons/texts shared by the components
│   ├── assets/
│   │   └── backgrounds/
│   │       └── floating-cards.svg  # Default background pattern (STYLE §4.1)
│   └── styles/
│       ├── tokens.css            # Design tokens: colors, spacing, fonts, durations as CSS variables
│       └── base.css              # Reset + global rules (background, safe areas, touch settings)
├── tests/
│   ├── core/                     # Vitest unit tests mirroring src/core/
│   ├── composables/              # The pure rules inside composables (when a swipe counts, chime pitch)
│   ├── services/                 # Storage (with the version check), pack loading, back guard, phone language
│   ├── stores/                   # Game and settings stores: play, reload, resume (M2 check)
│   ├── support/                  # Test helpers (in-memory localStorage)
│   ├── packs.test.ts             # Validates every card pack file (schema, duplicates, adult flag)
│   └── i18n.test.ts              # Checks every locale has all keys of en.ts
├── vite-plugins/
│   └── packIndex.plugin.ts       # Builds "virtual:pack-index": every pack without its cards (§6.3)
├── .editorconfig
├── .gitattributes                # LF line endings for every text file
├── .gitignore
├── .nvmrc
├── .prettierignore               # Markdown docs are not reformatted
├── .prettierrc.json
├── CLAUDE.md                     # Instructions for Claude Code (imports the docs)
├── LICENSE
├── env.d.ts                      # Vite types for TypeScript
├── eslint.config.ts
├── index.html                    # HTML shell; Vite injects the app here
├── package.json
├── README.md
├── tsconfig.json (+ tsconfig.app.json, tsconfig.node.json, tsconfig.vitest.json)
├── vite.config.ts
└── vitest.config.ts              # Tests run in Node, from tests/
```

Files may be added when needed (e.g. a new component), but **every addition is recorded in `docs/ARCHITECTURE.md`** in the same change.

---

## 5. Navigation: a state machine, not a router

The game has a fixed flow, so there are no URLs/pages. The store holds the current screen:
- `home` and `setup` are **app screens** outside any game. They're never saved.
- From `turnReady` on, the screen is the saved game's **phase** (`GameState.phase`). A game is created when Setup's Start is pressed.

```mermaid
stateDiagram-v2
    [*] --> home
    home --> setup: New game
    home --> turnReady: Continue game (restores the saved phase)
    setup --> turnReady: Start, createGame
    turnReady --> turnPlay: startTurn (3-2-1, then the timer)
    turnPlay --> turnPaused: pauseTurn (background or reload)
    turnPaused --> turnPlay: resumeTurn
    turnPlay --> turnReady: pauseTurn during the 3-2-1
    turnPlay --> turnSummary: timeUp, or the last card guessed
    turnSummary --> turnReady: confirmReview, cards left
    turnSummary --> roundEnd: confirmReview, deck empty (rounds 1-2)
    turnSummary --> gameEnd: confirmReview, deck empty (round 3)
    roundEnd --> turnReady: startNextRound
    gameEnd --> turnReady: Play again (new game)
    gameEnd --> home: Home
```

- `App.vue` renders the screen for the current app screen or game phase.
- **Overlays** (Practice, Tutorial, Settings, Menu, dialogs) are local UI state in `App.vue`, **not phases**. They are never saved and never change the game.
- The 3-2-1 countdown is a sub-state of `turnPlay` (`turn.countdownEndsAt`). The turn timer starts only when it ends.

**Why:** after a reload, restoring the saved state automatically restores the right screen. No URL syncing, no GitHub Pages 404 issues on refresh.

### 5.1 Engine transitions (`core/engine.ts`)
`createGame(settings, pool, rng)` · `startTurn(state, now)` · `guess(state, now)` · `skip(state, now)` · `timeUp(state, now)` · `pauseTurn(state, now)` · `resumeTurn(state, now)` · `toggleReviewCard(state, cardId)` · `confirmReview(state, rng)` · `startNextRound(state, rng)`. Undo lives next to the engine, in `core/undo.ts`: `undoableAction(state, now)` (the action Undo would take back now, if any) and `undoLastAction(state, now)`.
- Every function returns a **new** state and never throws for a normal user action. An action that isn't allowed in the current phase, or at the current time (a swipe during the 3-2-1 or after 0), returns the state unchanged.
- `now` is the current time in ms; `rng` is a random source (a function returning a number from 0 up to 1). The store passes `Date.now()` and `Math.random`; tests pass fixed times and a seeded random source.
- Randomness is used in three places:
  - `createGame` draws `settings.cardCount` random cards from the pool (the de-duplicated cards of the selected packs) and picks the starting team.
  - `confirmReview` reshuffles the deck when unticked cards return to it.
  - `startNextRound` reshuffles all cards.
- The game rules (turn duration, countdown, number of rounds, Undo time) come from `game.config.ts` in `settings.rules` and are saved inside `GameState`, so a saved game keeps the rules it started with.
- Ending a game early (menu → End game) isn't an engine transition. The store deletes the saved game and goes Home (GAMEPLAY §7).

### 5.2 Back button
On a phone, the system Back gesture/button would leave the site. Outside Home, and on Home while an overlay is open, `backGuard.service` pushes one history entry and listens to `popstate`. The Back press uses up the extra entry, so it is pushed again whenever Back must stay caught.
- **A dialog or an overlay is open** (any screen, Home included): Back closes the one on top, like its ✕ or Cancel. Practice opened from the Tutorial closes back to the Tutorial.
- **During a game** (every game phase except Game end), nothing open: Back opens the "Leave game?" dialog instead (Leave → Home, the game stays saved; Stay → nothing).
- **On Setup and on Game end**, nothing open: Back returns to Home (there is no game to leave, or it's already over and deleted).
- **On Home**, nothing open: Back behaves normally: the extra entry is removed (also one left over from before a reload).
- **Browser limit:** Chrome (and Firefox) skip history entries that a page adds without a tap, so pages can't trap the user. The entry pushed again after a Back is such an entry. So **two Back presses in a row with no tap in between leave the page** (the first opens "Leave game?", the second goes to the previous page in the tab, or closes it). One tap anywhere makes the entry count again. This can't be prevented and isn't worked around: the game is saved on every change, and the page that comes back shows Continue game (§7.1).

```mermaid
flowchart LR
    open{"Dialog or overlay open?"} -->|yes| close[Back closes the one on top]
    open -->|no| screen{Screen?}
    screen -->|Home| normal[Back leaves the site, as normal]
    screen -->|Setup or Game end| home[Back → Home]
    screen -->|other game phases| ask["Back → 'Leave game?'"]
    ask -->|Leave| home2[Home, game stays saved]
    ask -->|Stay| stay[Nothing changes]
```

---

## 6. Languages and card packs (modular content)

Two independent things:

| | UI language | Card language |
|---|---|---|
| What | Buttons, labels, rules text | The words players guess |
| Where | `src/i18n/locales/<lang>.ts` | `src/packs/<lang>/*.json` |
| Chosen | Settings (defaults to the phone's language if supported, else English) | **For now: always the UI language** (its packs, else the English packs). No picker in Setup yet |

They are separate on purpose, so a later version can let players mix them (e.g. English UI with Italian cards). Until then:
- **Card language:** Setup lists only the packs of the current UI language, falling back to English when that language has no packs. Adding a card-language picker later is a Setup-only change, because packs are already organised by language.
- **Phone language:** on the very first start (nothing saved yet), the UI language is the first of the phone's languages the app supports, compared without the region (`it-IT` → `it`), else English. After that the saved choice is kept; players change it in Settings. `language.service` reads the phone's list and sets `<html lang>`.
- **Team names** the players never typed (the default "Team A" of any language) are shown in the current language in Setup.

### 6.1 UI translations
- `en.ts` is the **source of truth**: a nested object of keys → strings. Its type defines all valid keys, so `t('setup.addTeam')` is autocompleted and a typo is a compile error.
- Other locales are typed as `Translation = typeof en`, so a missing key is a compile error too (and `i18n.test.ts` double-checks).
- Simple placeholders: `t('turn.points', { count: 3 })` → `"3 points"`. Plural forms handled with a `{one, other}` object only where needed.
- Missing key at runtime → falls back to English, never shows a blank.
- Supported UI languages are listed in `src/config/locales.config.ts`. Now: `en` and `it`. Italian has a version of every English card pack; while the card language follows the UI language, Italian players get only the Italian packs.

### 6.2 Card pack format
One JSON file = one pack. Example `src/packs/en/movies.json`:

```json
{
  "id": "en-movies",
  "language": "en",
  "name": "Movies",
  "description": "Famous films from every decade",
  "version": 1,
  "adult": false,
  "cards": [
    { "id": "001", "text": "The Lion King" },
    { "id": "002", "text": "Jurassic Park" }
  ]
}
```

- `id`: unique across all packs, `<language>-<slug>`. Card `id`s are unique inside a pack; the full card key is `<packId>/<cardId>`.
- `cards` are objects (not plain strings) so optional fields can be added later without breaking old packs (e.g. `difficulty`, `hint`, `category`).
- The pack `name` and `description` are written in the pack's own language.
- `adult`: optional, default `false`. `true` marks +18 content. Adult packs are never pre-selected, never restored from "last used" settings, never used in Practice, and need the 18+ confirmation in setup (GAMEPLAY §3.1).
- `secret`: optional, default `false`. `true` hides the pack until secret mode is on (GAMEPLAY §3.2). `packsForLanguage` leaves it out of the one list that Setup, Settings and Practice read.
- Card text: 1–40 characters, no leading/trailing spaces. Recommended pack size: **at least 60 cards**, so a 50-card game from one pack still has variety.

### 6.3 How packs are loaded
- **Every JSON dropped into a language folder is discovered automatically.** No registry file to update.
- **Only the pack list loads at start; cards load when used:**
  - Setup needs each pack's name, card count and `adult` flag right away. Vite can't import half of a JSON file, so a small build plugin (`vite-plugins/packIndex.plugin.ts`) reads every pack file at build time and generates the module `virtual:pack-index`: every valid pack **without its cards** (`PackInfo`).
  - The cards are loaded with a lazy `import.meta.glob('/src/packs/*/*.json')`: Vite turns each pack into its own small file, downloaded only when that pack is used (selected in Setup, or a game starts).
  - The PWA still caches every pack file for offline play.
  - In `npm run dev`, the index follows the pack files: editing, adding or deleting a pack (or a whole language folder) rebuilds it and reloads the page. No restart needed.
- Each pack is validated by `core/validation.ts`: required fields, card text length, no duplicate cards, `adult` and `secret` are booleans if present, and its language matches its folder.
  - The plugin skips invalid packs with a build warning.
  - `packs.service` checks again when it loads a pack's cards.
  - `packs.test.ts` makes invalid packs fail the tests (and the deploy) first.
- When a game starts, the **actual drawn card texts are copied into the game state**. A saved game therefore resumes correctly even if a pack is later edited or removed.
- In setup, the player picks one or more packs of the current card language (§6). Duplicate texts across selected packs are de-duplicated (case- and accent-insensitive).

### 6.4 Adding content (documented in `docs/CONTENT.md`)
- **New card pack:** add a JSON file to `src/packs/<lang>/`. Run `npm run test`. Done.
- **New card language:** create `src/packs/<lang>/` with at least one pack. While the card language follows the UI language (§6), its packs show in Setup only when the same UI language exists too.
- **New UI language:** add `src/i18n/locales/<lang>.ts` and add the code to `locales.config.ts`.
- Check that the font covers the language's letters (STYLE §3).

---

## 7. State persistence & resume

**Goal:** if the page reloads, the browser is closed, or the phone kills the tab, the players can reopen the site and continue exactly where they were.

### 7.1 How
- Two separate saved items (keys in `storage.config.ts`):
  - **game**: the whole `GameState`; deleted when a game ends or is ended from the menu.
  - **settings**: UI language, last **non-adult** packs, the packs switched off in Settings (GAMEPLAY §9; 18+ ones too: that only hides them from Setup's 18+ group, it never selects one), number of cards, team sizes and names, sound on/off, secret mode on (GAMEPLAY §3.2), "first launch hint seen", "silent-mode hint seen"; kept forever. A setting an older version saved and this one doesn't know is dropped. The 18+ confirmation is **never** saved.
- `GameState` is a plain serializable object (no classes, no functions, no `Date` objects; times as numbers in ms).
- The game store saves the game together with the Setup choices it came from (needed for Play again). It saves on **every state change** (a synchronous Vue `watch` on the store state) and also on `visibilitychange → hidden` / `pagehide` (the last reliable moment on mobile).
- On app start the app always opens on **Home**. If a valid saved game exists, Home shows **Continue game** as the main button; Continue restores the saved phase. **New game** with a saved game asks "Discard the current game?" first.
- Missing, corrupted, or incompatible saved data → treated as "no saved game", never a crash.
- **Several copies of the app:** the saved data is shared by every copy of the app in the browser: a second tab, or an older page of the same tab that Back brings back from the browser's memory (back/forward cache) exactly as it was left, e.g. on Setup with no game. Each copy remembers what it last read or wrote. When a page is shown again (back from the background, or brought back by Back/Forward) and the saved data was changed by another copy meanwhile, that copy is out of date: it **reloads**, so it opens on Home with Continue game like after any reload. Otherwise an out-of-date copy would hide Continue, or overwrite a newer game.
- **App version check:**
  - Every build has a semantic version (§10).
  - The saved game stores the version of the build that wrote it.
  - On start, if that version is **different** from the running build (any difference, even a patch), the saved game is deleted. Home then shows a one-time note: "Your saved game was made with a different version of Three Rounds and can't be continued."
  - There are no migrations: an old save is never converted.
- **Settings survive updates:** each saved setting is checked on load, and a missing or invalid one falls back to its default.

### 7.2 Timer during reload or background
- The timer is stored as timestamps (`turn.endsAt`), never as a counter that decrements, because phones pause JavaScript in background tabs.
- If the page goes to background (screen lock, app switch) or reloads **during an active turn**, the turn moves to `turnPaused` and the **remaining time is saved**. On return, the Paused screen shows **Continue**; a new `turn.endsAt` is calculated from the saved remaining time. If no time was left, the turn ends as if time ran out.
- If it happens **during the 3-2-1 countdown**, the turn hasn't started: the game goes back to `turnReady`.
- The current card stays hidden while paused, so nobody gets a free look.

### 7.3 Known limits (accepted)
- State is per browser, per device. No sync between phones.
- Private/incognito mode may lose data when closed.
- iOS Safari may delete site data after ~7 days of not visiting the site. Irrelevant for a game in progress.
- Saved data in a home-screen PWA on iOS is separate from the same site opened in Safari (a game started in one doesn't appear in the other).
- Installing an app update loses an unfinished saved game (§7.1). A running game is never interrupted, because the update is only offered on Home (§8.1).
- Two Back presses in a row during a game, with no tap in between, leave the page (browser rule, §5.2). The game stays saved; coming back shows Continue game.

---

## 8. Mobile requirements

- Mobile-first layout, portrait. Minimum tap target 48×48 px; the swipeable card is the main control (STYLE §5).
- Use `100dvh` (not `100vh`) and safe-area insets (`env(safe-area-inset-*)`) for notched phones.
- Disable accidental zoom / text selection on game controls; prevent pull-to-refresh and page scroll during a turn (`overscroll-behavior: none`, `touch-action: none` on the card). A card flying off the screen must not make the page wider, or phones zoom out for a moment: `overflow-x: clip` on `html` and `body` (on `html` alone, phones ignore it).
- **Screen Wake Lock API** during a turn so the screen doesn't dim. Re-acquire it after the tab becomes visible again. Fail silently if unsupported.
- Vibration per action where supported (Android, STYLE §7). iOS has no vibration API → sound only.
- Audio must be "unlocked" by a user tap before it can play, on iOS and on Android (handled in `feedback.service.ts`). For a finger, only the lift counts as a tap (`pointerup`, `touchend`, `click`), not the touch-down; and iOS can stop the audio again later, so every tap wakes it while it isn't running.

### 8.1 PWA (installable + offline)
- `vite-plugin-pwa` generates the manifest and a service worker.
- Manifest: name "Three Rounds", short name "3 Rounds", `display: standalone`, `orientation: portrait`, `theme_color` and `background_color` = `--color-paper` (`#F6EEF0`), icons from `public/icons/` (192 simplified, 512 full, maskable 512, Apple touch 180).
- Precache everything (app, all card packs, font files, background SVG, logos), so after the first visit the game works with no connection.
- Update strategy: `registerType: 'prompt'`. When a new version is deployed, show a small "Update available" banner on Home only. Never auto-reload, because that would interrupt a game.
- PWA features are off in `npm run dev`; test them with `npm run build && npm run preview`.

---

## 9. Coding standards

### General
- **TypeScript strict**. No `any` (use `unknown` + narrowing if needed).
- **No magic values**: every number, duration, limit, key or tunable lives in `src/config/`. Every user-visible text lives in `src/i18n/` (one exception: the page description in `index.html`, which search engines and link previews read without running the app; English only). Every card text lives in `src/packs/`. Every color, size and duration used in CSS lives in `src/styles/tokens.css`.
- **DRY**: repeated UI → a component in `components/`; repeated Vue logic → a composable; repeated logic → a function in `core/`. Practice mode reuses the Play components, it doesn't copy them.
- Small files: one component / one responsibility per file. If a file passes ~200 lines, split it.
- Prefer pure functions and immutable updates in `core/`.
- No new dependency without a reason written in the commit message. Keep the bundle small.

### Naming
| Thing | Convention | Example |
|---|---|---|
| Vue components | PascalCase, multi-word | `TurnPlayScreen.vue`, `CardStack.vue` |
| TS files | camelCase + role suffix | `game.store.ts`, `storage.service.ts` |
| Composables | `useXxx` | `useCountdown.ts` |
| Constants | UPPER_SNAKE_CASE | `TURN_DURATION_MS` |
| Types/interfaces | PascalCase | `GameState`, `CardPack` |
| CSS variables | kebab-case with prefix | `--color-ink`, `--space-md` |
| Pack files | kebab-case | `famous-people.json` |
| i18n keys | dot-separated, grouped by screen | `setup.addTeam`, `turn.skip` |

### Vue specifics
- Always `<script setup lang="ts">`.
- Props and emits typed with `defineProps<…>()` / `defineEmits<…>()`.
- Styles in components use `<style scoped>` and only reference CSS variables from `tokens.css` (no hard-coded colors or sizes).
- No hard-coded text in templates: always `t('…')`.

### Testing
- Every function in `src/core/` has unit tests in `tests/core/`. Required cases include: skip loop and last-card rule, review untick returning cards, round end only after Confirm (incl. the reopened-round case), time left lost when the deck runs out, rotation with uneven teams and across rounds, pause/resume time maths, scoring.
- All card packs and all locales are validated by tests.
- Services and stores are tested too, in plain Node: `localStorage` is replaced by an in-memory copy (`tests/support/memoryStorage.ts`) and the clock by Vitest's fake timers.
- UI components are not unit-tested; they are tested manually with the checklist in §14.2.
- In `src/core/` and `src/config/`, relative imports include the `.ts` extension (`from './types.ts'`), because the pack index plugin loads these files at build time in plain Node, without the `@` alias.
- `npm run test` must pass before a deploy (enforced by the workflow).

### Git
- Branch `main` = deployed version. Work on short feature branches, merge when done.
- Commit messages in [Conventional Commits](https://www.conventionalcommits.org) style: `feat: add skip button`, `fix: timer resume after reload`, `content: add en/sports pack`, `docs: update architecture`.
- `.gitignore` covers: `node_modules/`, `dist/`, `dev-dist/`, `coverage/`, `.env*`, `*.log`, `.DS_Store`, `Thumbs.db`, `.vscode/*` except `.vscode/extensions.json` and `.vscode/settings.json`, `.idea/`, `.claude/settings.local.json`.

---

## 10. Build & deployment

- Hosting: GitHub Pages from a **public** repo, deployed by **GitHub Actions** (`.github/workflows/deploy.yml`): on push to `main` → `npm ci` → `npm run lint` → `npm run test` → `npm run build` → publish `dist/` with the official Pages actions.
- In repo settings: *Pages → Source → GitHub Actions*.
- `vite.config.ts` must set `base: '/<repo-name>/'` (e.g. `/three-rounds/`) because the site is served from `https://<user>.github.io/<repo-name>/`. The PWA manifest `scope` and `start_url` must use the same base. Keep the repo name in one constant.
- Never commit secrets (none are needed; there is no backend).

### App version
- Every build has a **semantic version** `MAJOR.MINOR.PATCH`: the `version` field of `package.json`, injected at build time by Vite (`define` → `__APP_VERSION__`). It is the only source of the version.
- Bump it in every change that changes the app:
  - `fix:` → PATCH
  - `feat:` or `content:` → MINOR
  - a breaking change → MAJOR
- Docs-only and tooling-only changes (`docs:`, `chore:`) don't bump it.
- The saved game is tied to this version (§7.1). Two different builds must never share a version, otherwise an incompatible save could be loaded.

### npm scripts
| Script | Does |
|---|---|
| `dev` | Local dev server with hot reload (`npm run dev -- --host` to test on a phone) |
| `build` | Type-check + production build to `dist/` |
| `preview` | Serve `dist/` locally (use this to test PWA/offline) |
| `test` | Run Vitest (game logic, packs, locales) |
| `lint` / `lint:fix` | ESLint check / auto-fix |
| `format` | Prettier on all files |

---

## 11. Future native app path

Recommended route: **Capacitor** (wraps the same Vue web app into iOS/Android apps). To keep that migration cheap, from day one:
- Keep `core/` free of browser/Vue code (§3).
- Access storage, wake lock, sound, vibration and history **only** through `src/services/`. Later each service gets a Capacitor implementation (e.g. `@capacitor/preferences`, `@capacitor/haptics`) with the same interface.
- Don't rely on URL routing (already the case, §5).
- Don't rely on hover; design for touch only.
- Card packs are bundled, so they work identically inside a native app.
- The **Exit** button on Home exists only in the native build (a web page can't close itself). Show it through a small platform check in a service, never in the web build.

---

## 12. Documentation rules

- `docs/ARCHITECTURE.md` is a **living map**: one entry per folder and per file, saying what it does and who uses it, plus the main data flows. Claude Code must update it in the same change whenever a file is added, renamed, moved or deleted, or its responsibility changes.
- `docs/CONTENT.md` explains, for non-developers, how to add a card pack or a language (§6.4).
- Every file starts with a 1–3 line header comment stating its purpose.
- Non-obvious logic gets a short comment explaining **why**, not what.
- `CLAUDE.md` (root) contains short working rules for Claude Code and imports the docs with `@docs/TECHNICAL.md`, `@docs/GAMEPLAY.md`, `@docs/STYLE.md`, `@docs/ARCHITECTURE.md` so they are always loaded.
- When a decision changes, the spec is updated **in the same change** as the code (specs never lag behind the code).
- `README.md`: what the game is, link to the live site, how to run it locally, how to deploy.

---

## 13. Decisions log

| # | Topic | Decision |
|---|---|---|
| 1 | Languages | English first. UI languages and card languages are independent and modular (§6) |
| 2 | Card content | JSON packs per language, auto-discovered, player picks packs in setup; `adult` flag (§6.2–6.3) |
| 3 | Timer on reload/background | Pause, show Continue, card hidden; during countdown → back to Ready (§7.2) |
| 4 | Resume | App opens on Home; "Continue game" restores the saved phase (§7.1) |
| 5 | PWA | Yes: installable + offline, update prompt instead of auto-reload (§8.1) |
| 6 | Hosting | Public repo + GitHub Pages via GitHub Actions (§10) |
| 7 | Routing | No router; screen derived from game phase; overlays are not phases (§5) |
| 8 | CSS approach | Plain CSS + CSS variables, scoped styles (STYLE) |
| 9 | Controls | Swipe via custom Pointer Events composable + buttons + keyboard |
| 10 | Sounds | Generated with Web Audio API in `feedback.service.ts` |
| 11 | Back button | Intercepted during a game with a "Leave game?" dialog (§5.2) |
| 12 | Save compatibility | Semantic app version from `package.json`; a saved game from a different version is deleted with a one-time note, no migrations; settings are kept (§7.1, §10) |
| 13 | Randomness and time in `core/` | Always passed in (`rng`, `now`), never read inside, so every rule is testable (§5.1) |

---

## 14. Implementation plan

Build in this order. Each milestone ends with something that runs, a commit, and an updated `ARCHITECTURE.md`. Deploying early (M0) means problems with GitHub Pages show up on day one, not at the end. M6 was built before M5: after the first phone test, Settings and the Tutorial on Home mattered more than the last motion polish.

| # | Milestone | Done when |
|---|---|---|
| M0 | **Scaffold & tooling:** create-vue, ESLint/Prettier, `.gitignore`, `.editorconfig`, `.nvmrc`, `.vscode/`, `CLAUDE.md`, docs, `LICENSE`, `README`, `base` in `vite.config.ts`, deploy workflow | A "Three Rounds" placeholder page is live on GitHub Pages |
| M1 | **Core engine + tests:** `types`, `random`, `deck`, `rotation`, `engine`, `scoring` | All §9 required test cases pass, no UI yet |
| M2 | **Data layer:** config files, i18n helper + `en.ts`, `packs.service` + 2 starter packs (≥ 60 cards each), `storage.service`, stores with auto-save | A test or a debug page can start a game, play turns, reload and resume |
| M3 | **Game flow:** all screens (buttons, no swipe yet), menu, dialogs, back guard. Pulled forward because a game can't be played or judged without them: `useCountdown` (from M4); `tokens.css`, `base.css`, Patrick Hand, the floating-cards background, team tints and the static look of every component (`CardStack`, `FitText`, `TimerRing`, `TeamPill`, `ActionButtons`…), following `docs/design/` (from M5) | A full game can be played start to finish on a phone |
| M4 | **Play feel:** `useSwipeCard` and the swipe stamps on `CardStack`, the "juicy" swipe effects (STYLE §5.2: pile rising, stamp slam, springy next card, sage burst, "+1" pop, rising chime streak), sounds, vibration, Sound on/off in the menu, wake lock, pause on background, the swipe and silent-mode hints on Ready. Pulled forward from M5: the 3-2-1 and last-seconds animations, and the screens fading in (the review sliding up) | Turns feel right on a real iPhone and Android phone |
| M5 | **Motion pass:** scores counting up on Round end, the game-end confetti, a check of every animation with Reduce motion on, and a final check of every screen against STYLE.md | Matches STYLE.md; **card readability test** done (STYLE §3) |
| M6 | **Extras:** Practice mode, Tutorial, Settings (UI language, sound, packs switched on/off), Tutorial and Settings on Home, 18+ pack flow with the first 18+ pack, first-launch hint, Back closing overlays | GAMEPLAY §3.1, §8 and §9 work |
| M7 | **PWA & release:** logo SVGs and icon exports, manifest, service worker, update banner, full manual checklist (§14.2) | Installs on both platforms, works in airplane mode, checklist passes |

### 14.1 Content
Card packs are written separately from the code (they can be drafted with Claude Code). They must be **original lists**, not copied from the commercial game. v1 needs at least 2 non-adult English packs of 60+ cards. It has three (Movies and Animals 120 cards, Famous people 111) and one 18+ pack (After Dark, 75 cards).

### 14.2 Manual test checklist (run on a real iPhone and a real Android phone)
- Full game, 2 vs 2 and 4 vs 3, 20 and 50 cards.
- Number of cards slider: drag it with a thumb; only one 40-card pack → it ends at 40; packs with 20–24 cards → it can't move; fewer than 20 or no pack → slider greyed out where it was, Start off with a message; select a pack again → the knob, the fill and the number agree; choose 50, remove packs, add them back → 50 again.
- Reload the page in every phase; close and reopen the browser mid-turn; lock the screen mid-turn → Paused with the correct remaining time.
- Reload during the 3-2-1 countdown → back to Ready.
- Swipe right/left, fast flicks, slow drags released early, vertical drags, edge swipes on iPhone Safari (no Back navigation), double swipes (counted once).
- Undo: after a Guessed (the card flies back in from the right and is missing from the review) and after a Skip (back in from the left); the button goes when its ring is empty or after one tap (one action only, once), and the next action brings a fresh one; nothing to undo after 0 or after the last card's guess; the same in Practice.
- Review: untick, re-tick, untick the last card of a round → round continues; time runs out → the card on screen is offered below the list, face down until tapped (face down again after a reload, unless ticked), then unticked; ticking it adds a point and Confirm takes it out of the deck (on the round's last card → round end), left unticked it comes back later; the deck runs out → no such card; empty the deck with time left → the next round starts with the other team and a full timer.
- Back button/gesture during a game → "Leave game?"; with a sheet or Practice open (also on Home) → it closes.
- Back twice quickly during a turn (no tap in between) → the page is left; coming back (Forward, the tab, or the older Three Rounds page Back lands on) shows Home with Continue game. Same with a second tab: start a game in one, switch to the other → it reloads with Continue game.
- Sound on/off, iPhone silent switch hint, vibration on Android.
- 18+ flow: hidden by default, confirmation, not restored in the next setup, never in Practice.
- Secret packs: not in Setup, Settings or Practice at first; tap the name on Home → the last taps are counted down, then secret mode is on (sound, no page zoom); the packs are there in every language that has some, also after a reload.
- PWA: install, open in airplane mode, deploy a new version → update banner appears only on Home.
- Reduce motion turned on in the phone settings.
- Long card texts (40 characters) fit without being cut.
