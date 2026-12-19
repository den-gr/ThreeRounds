# Three Rounds — Architecture Map

> **Living document.** Claude Code updates it in the same change whenever a file is added, renamed, moved, deleted or changes responsibility (TECHNICAL §12).
> Purpose: let the developer understand what every part of the app does without reading the code.
> Status column: `planned` → `done` (and the milestone where it was built).

---

## 1. The big picture

```mermaid
flowchart TD
    user([You tap / swipe]) --> view["screens/ + components/<br/>what you see (Vue components)"]
    view -->|emit 'guessed'| store["stores/game.store.ts<br/>the single place that holds the game state"]
    store -->|calls| engine["core/engine.ts<br/>the rules: old state + action → new state<br/>(plain TypeScript)"]
    engine -->|new state| store
    store -->|saves on every change| storage["services/storage.service.ts"]
    storage --> ls[(localStorage)]
    store -->|Vue reactivity| view
```

Three layers, each with one job:
| Layer | Folder | Job | Knows about Vue? |
|---|---|---|---|
| **View** | `screens/`, `overlays/`, `components/`, `composables/` | Show things, catch user input | Yes |
| **State** | `stores/` | Hold the current state, call the rules, trigger saving | Yes (Pinia) |
| **Rules** | `core/` | Decide what happens. Pure functions, fully tested | **No** |
| Helpers | `services/` | Talk to the browser: storage, sound, vibration, wake lock, back button | No |
| Settings | `config/`, `i18n/`, `packs/`, `styles/tokens.css` | Every number, text, card and color | No |

---

## 2. Flows worth knowing

### 2.1 Life of a swipe
1. `components/CardStack.vue` uses `composables/useSwipeCard.ts` to follow the finger.
2. Dragged far enough right → it emits `guessed`.
3. `screens/TurnPlayScreen.vue` calls `gameStore.guess()`.
4. The store calls `core/engine.ts → guess(state, now)`, which returns a new state (card marked solved, next card on top, turn log updated).
5. The store replaces its state → `services/feedback.service.ts` plays the Guessed sound → `storage.service.ts` saves.
6. Vue redraws the card stack with the next card.

### 2.2 What happens on reload
1. `main.ts` starts the app; `stores/game.store.ts` asks `storage.service.ts` for a saved game.
2. `storage.service.ts` compares the save's app version with the running build. If they differ, it deletes the save and Home shows a one-time note (TECHNICAL §7.1).
3. The app opens on Home. If a valid save exists, Home shows **Continue game**.
4. Continue restores the saved phase. If the save was in the middle of a turn, the engine turns it into `turnPaused`; if it was in the 3-2-1 countdown, into `turnReady`.
5. `App.vue` shows the screen for that phase.

### 2.3 How card packs are found and loaded
Packs are JSON files in `src/packs/<lang>/`. Setup needs only their names and card counts; the cards are downloaded only for the packs actually used (TECHNICAL §6.3).

```mermaid
flowchart TD
    files[("src/packs/&lt;lang&gt;/*.json")] -->|read at build time| plugin["vite-plugins/packIndex.plugin.ts<br/>checks each pack with core/validation.ts"]
    plugin -->|"virtual:pack-index<br/>(every pack, without its cards)"| service["services/packs.service.ts"]
    files -->|"one small file per pack,<br/>downloaded only when used"| service
    service -->|"listPacks / packsForLanguage<br/>(names, card counts, 18+ flag)"| setup["Setup screen (M3)"]
    service -->|"loadPacks(ids)<br/>(cards, checked again)"| store["stores/game.store.ts → startGame"]
    store -->|"buildCardPool + createGame<br/>(the drawn cards are copied into the game)"| engine["core/"]
```

### 2.4 Inside `core/`: who uses whom
The phases and the engine function behind each step are drawn in TECHNICAL §5.

```mermaid
flowchart LR
    engine["engine.ts<br/>game transitions"] --> deck["deck.ts<br/>pool, draw, move to back"]
    engine --> rotation["rotation.ts<br/>who plays next"]
    engine --> scoring["scoring.ts<br/>points"]
    engine --> random["random.ts<br/>shuffle"]
    deck --> random
    types["types.ts<br/>shapes of all data"] -.-> engine & deck & rotation & scoring & random
```

`engine.ts` is the only file the store needs to call for actions; `scoring.ts` is also read directly by screens (scores, the live "+7" in the review).

---

## 3. File map

### Root
| File | What it does | Status |
|---|---|---|
| `CLAUDE.md` | Working rules for Claude Code; loads the docs | done (specs) |
| `README.md` | What the game is, live link, how to run and deploy | done (M0) |
| `LICENSE` | GNU AGPL-3.0 licence for the code and card packs | done (M0) |
| `index.html` | HTML shell; Vite injects the app into it | done (M0) |
| `package.json` / `package-lock.json` | Dependencies and npm scripts / exact installed versions (never edit the lock by hand) | done (M0) |
| `vite.config.ts` | Vite settings: `base` path `/ThreeRounds/` for GitHub Pages (one constant), Vue plugin, dev tools, pack index plugin, `@` → `src/` alias. Puts the `package.json` version into the build as `__APP_VERSION__`. PWA plugin added in M7 | done (M0, M2) |
| `vite-plugins/packIndex.plugin.ts` | Build-time plugin: reads every pack file, checks it, and creates the module `virtual:pack-index` (every valid pack without its cards). Invalid packs are skipped with a warning | done (M2) |
| `vitest.config.ts` | Test settings: runs `tests/**/*.test.ts` in plain Node (no browser DOM needed) | done (M0) |
| `env.d.ts` | Tells TypeScript about Vite features (`import.meta.glob`, asset imports), the `__APP_VERSION__` constant and the `virtual:pack-index` module | done (M0, M2) |
| `tsconfig.json` | Root TypeScript config; only points to the three below | done (M0) |
| `tsconfig.app.json` | TypeScript rules for `src/` (browser code) | done (M0) |
| `tsconfig.node.json` | TypeScript rules for the config files (`vite.config.ts`, `eslint.config.ts`…) and `vite-plugins/` | done (M0, M2) |
| `tsconfig.vitest.json` | TypeScript rules for `tests/` | done (M0) |
| `eslint.config.ts` | Lint rules: Vue + TypeScript, Vitest rules in `tests/`, formatting left to Prettier | done (M0) |
| `.prettierrc.json` / `.prettierignore` | Code formatting style (no semicolons, single quotes, 100 columns) / files Prettier skips (Markdown docs) | done (M0) |
| `.editorconfig` | UTF-8, 2-space indent, LF line endings in every editor | done (M0) |
| `.gitattributes` | Stores all text files with LF endings, so Windows and CI agree | done (M0) |
| `.gitignore` | What git never tracks (TECHNICAL §9) | done (M0) |
| `.nvmrc` | Node.js version (26, current LTS); also used by the deploy workflow | done (M0) |
| `.vscode/extensions.json` | Extensions VS Code suggests (Vue - Official, ESLint, Prettier, EditorConfig, Vitest) | done (M0) |
| `.vscode/settings.json` | Format on save, ESLint fixes on save, config files nested in the Explorer | done (M0) |
| `.github/workflows/deploy.yml` | Lint → test → build → deploy to GitHub Pages on push to `main` | done (M0) |

### `src/` entry
| File | What it does | Status |
|---|---|---|
| `main.ts` | Creates the Vue app, installs Pinia, mounts it. Fonts and global styles are added in M5 | done (M0) |
| `App.vue` | Now: placeholder title, already read from the UI texts with `t()`. From M3: shows the screen for the current phase, plus overlays | placeholder (M0), planned (M3) |

### `src/core/` (rules, pure TypeScript)
| File | What it does | Status |
|---|---|---|
| `types.ts` | Shapes of all data: `GameState`, `TurnState`, `Card`, `CardPack`, `PackInfo` (a pack without its cards), `GameSetup` (the Setup choices), `Team`, `GameRules`, `GamePhase`, the `Rng` random-source type… | done (M1, M2) |
| `random.ts` | `shuffle` (Fisher–Yates) and `randomInt`, always with a random source passed in | done (M1) |
| `deck.ts` | Card pool from packs without duplicate texts (case/accent-insensitive), random draw, move a card to the back | done (M1) |
| `rotation.ts` | Who plays next: teams alternate, players rotate, both across rounds | done (M1) |
| `engine.ts` | All game transitions: create game, start turn, guess, skip, time up, pause/resume, review, confirm, next round. Also `timeLeftMs` and `currentCard` for display | done (M1) |
| `scoring.ts` | Solved cards of a turn, points per team per round, totals, winner or draw | done (M1) |
| `validation.ts` | Checks untrusted data: a pack file (fields, id format, card text length, duplicates), a saved game and its setup. Used by the pack index plugin, `packs.service` and `game.store` | done (M2) |

### `src/stores/`, `src/services/`, `src/composables/`
| File | What it does | Status |
|---|---|---|
| `stores/game.store.ts` | Holds the current app screen (`home` / `setup` / `game`), the game and the Setup choices it came from. Wraps every engine action, starts a game from the chosen packs, Play again, End game. Saves on every change; on start it restores a saved game (pausing a running turn) | done (M2) |
| `stores/settings.store.ts` | UI language, sound on/off, last Setup choices (only non-adult packs), first-launch and practice hint flags. Checks every saved value and saves on every change | done (M2) |
| `services/storage.service.ts` | Safe load/save/clear of localStorage (never throws); deletes a saved game written by a different app version and reports it as `outdated` (TECHNICAL §7.1) | done (M2) |
| `services/packs.service.ts` | Pack list from `virtual:pack-index`, packs for a language (else English), and loading a pack's cards on demand (each pack once, checked again) | done (M2) |
| `services/feedback.service.ts` | Generated sounds + vibration | planned (M4) |
| `services/wakeLock.service.ts` | Keeps the screen on during a turn | planned (M4) |
| `services/backGuard.service.ts` | Turns the Back button into "Leave game?" during a game | planned (M3) |
| `composables/useCountdown.ts` | Live seconds left, computed from timestamps | planned (M4) |
| `composables/useSwipeCard.ts` | Drag, thresholds, commit/spring-back, keyboard arrows | planned (M4) |

### `src/screens/`, `src/overlays/`, `src/components/`
| File | What it does | Status |
|---|---|---|
| `screens/*Screen.vue` | One full screen per game phase (Home, Setup, TurnReady, TurnPlay, TurnPaused, TurnSummary, RoundEnd, GameEnd) | planned (M3) |
| `overlays/*.vue` | Practice, Tutorial, Settings, Menu, Confirm dialog | planned (M3/M6) |
| `components/*.vue` | CardStack, FitText, TimerRing, TeamPill, RoundBadge, ActionButtons, ScoreBoard, BaseButton | planned (M3–M5) |

### Content and settings
| Folder / file | What it does | Status |
|---|---|---|
| `src/config/app.config.ts` | `APP_VERSION`, the build's version from `package.json` | done (M2) |
| `src/config/game.config.ts` | Game rules (turn 30 s, 3-2-1, 3 rounds), card count options, team limits, card text length, recommended pack size | done (M2) |
| `src/config/storage.config.ts` | localStorage keys for the game and the settings | done (M2) |
| `src/config/locales.config.ts` | Supported UI languages (`en`) and the default one | done (M2) |
| `src/config/swipe.config.ts`, `sounds.config.ts` | Swipe thresholds and timings; generated sounds and vibration patterns | planned (M4) |
| `src/i18n/index.ts` | `t()` helper: typed keys, `{placeholders}`, plural forms, fallback to English; current UI language | done (M2) |
| `src/i18n/locales/en.ts` | English UI texts; the source every other language must match. Grows with each screen | done (M2) |
| `src/packs/en/movies.json`, `famous-people.json` | The two starter card packs, 80 original cards each (see `docs/CONTENT.md`) | done (M2) |
| `src/styles/tokens.css` | Colors, sizes, fonts, durations (STYLE.md) | planned (M5) |
| `src/styles/base.css` | Reset, background pattern, safe areas, touch settings | planned (M5) |
| `src/assets/backgrounds/floating-cards.svg` | Background pattern | planned (M5) |
| `public/logo-*.svg`, `public/icons/` | Logo masters and app icons | planned (M7) |

### `tests/`
| File | What it does | Status |
|---|---|---|
| `tests/core/helpers.ts` | Shared test tools: seeded random source, test rules and times, sample cards and packs, shortcuts to a running turn | done (M1) |
| `tests/core/random.test.ts`, `deck.test.ts`, `rotation.test.ts`, `scoring.test.ts` | Unit tests for the matching `core/` file | done (M1) |
| `tests/core/engine.turn.test.ts` | Engine, part 1: create game, countdown, guess, skip loop, last-card rule, time up, pause/resume maths | done (M1) |
| `tests/core/engine.review.test.ts` | Engine, part 2: review untick, Confirm, round end only after Confirm, reopened round, time left lost, next round, a full simulated game | done (M1) |
| `tests/core/validation.test.ts` | Pack, saved-game and setup checks: valid data passes, each kind of mistake is caught | done (M2) |
| `tests/packs.test.ts` | Every real pack file is valid, matches its folder and file name, has a unique id and is in the pack index; v1 has 2 non-adult English packs of 60+ cards | done (M2) |
| `tests/i18n.test.ts` | Every language has all the texts of `en.ts`, none empty, same placeholders; `t()` placeholders, plurals and fallbacks | done (M2) |
| `tests/services/storage.service.test.ts` | Save/load, version check (`outdated`), corrupted or blocked storage never crashes | done (M2) |
| `tests/services/packs.service.test.ts` | Pack list, language fallback, lazy loading of cards (each pack once) | done (M2) |
| `tests/stores/settings.store.test.ts` | Defaults, bad saved values fall back to defaults, every change is saved and read back, last Setup choices never keep adult packs | done (M2) |
| `tests/stores/game.store.test.ts` | The M2 check: start a game, play turns, "reload", Continue (paused with the right time left), outdated and corrupted saves, Home, End game, Play again | done (M2) |
| `tests/support/memoryStorage.ts` | In-memory `localStorage` stand-ins (a working one and a broken one) for service and store tests | done (M2) |

---

## 4. Vue words used in this project

| Word | Meaning |
|---|---|
| **Component** | A `.vue` file with three parts: `<template>` (HTML), `<script setup>` (logic), `<style scoped>` (CSS that only affects this file) |
| **Props** | Data a parent component passes down to a child (read-only for the child) |
| **Emits** | Events a child sends up to its parent ("the card was swiped right") |
| **Reactive / ref / computed** | Values Vue watches: when they change, the screen updates by itself |
| **Composable** | A reusable `useXxx()` function holding Vue logic (e.g. `useSwipeCard`) |
| **Store (Pinia)** | A shared object holding app state; any component can read it, only its actions change it |
| **watch** | Runs a function whenever a reactive value changes. The stores use it to save after every change (`flush: 'sync'` = right away, not at the next screen update) |
| **Virtual module** | A module that exists only inside the build (here `virtual:pack-index`): a Vite plugin writes its code instead of it coming from a file |
| **Vite** | The tool that runs the dev server and builds the final `dist/` folder |
