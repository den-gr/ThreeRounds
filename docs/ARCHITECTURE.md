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
Until M4 there is no swipe yet: steps 1–2 are a tap on the Guessed button, and step 5 has no sound.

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

### 2.4 What `App.vue` shows
`App.vue` reads `screen` from the game store (and the game's `phase`) and shows the matching screen. The menu and the dialogs are its own local state, on top of the screen. The Back button rules are in TECHNICAL §5.2.

```mermaid
flowchart TD
    app["App.vue"] -->|"screen = 'home'"| home["HomeScreen"]
    app -->|"screen = 'setup'"| setup["SetupScreen<br/>(form logic: useSetupForm)"]
    app -->|"screen = 'game'"| phase{game.phase}
    phase -->|turnReady| ready["TurnReadyScreen"]
    phase -->|turnPlay| play["TurnPlayScreen<br/>(clock: useCountdown)"]
    phase -->|turnPaused| paused["TurnPausedScreen"]
    phase -->|turnSummary| review["TurnSummaryScreen"]
    phase -->|roundEnd| roundEnd["RoundEndScreen"]
    phase -->|gameEnd| gameEnd["GameEndScreen"]
    app -.->|on top, not saved| overlays["GameMenu, ConfirmDialog"]
```

Screens never change the game themselves: a button calls a store action (`store.guess()`, `store.confirmReview()`…), the store changes the state, and Vue redraws.

### 2.5 Inside `core/`: who uses whom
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

`engine.ts` is the only file the store needs to call for actions; the store also turns `scoring.ts` into the scores and the live "+7" the screens show. `setup.ts` (Setup rules) and `validation.ts` stand apart: they are used by the Setup form, the settings store and the pack plugin, not by the engine.

---

## 3. File map

### Root
| File | What it does | Status |
|---|---|---|
| `CLAUDE.md` | Working rules for Claude Code; loads the docs | done (specs) |
| `README.md` | What the game is, live link, how to run and deploy | done (M0) |
| `LICENSE` | GNU AGPL-3.0 licence for the code and card packs | done (M0) |
| `index.html` | HTML shell; Vite injects the app into it. `viewport-fit=cover` lets the layout use the safe areas of notched phones | done (M0, M3) |
| `package.json` / `package-lock.json` | Dependencies and npm scripts / exact installed versions (never edit the lock by hand) | done (M0) |
| `vite.config.ts` | Vite settings: `base` path `/ThreeRounds/` for GitHub Pages (one constant), Vue plugin, dev tools, pack index plugin, `@` → `src/` alias. Puts the `package.json` version into the build as `__APP_VERSION__`. PWA plugin added in M7 | done (M0, M2) |
| `vite-plugins/packIndex.plugin.ts` | Build-time plugin: reads every pack file, checks it, and creates the module `virtual:pack-index` (every valid pack without its cards). Invalid packs are skipped with a warning | done (M2) |
| `vitest.config.ts` | Test settings: runs `tests/**/*.test.ts` in plain Node (no browser DOM needed) | done (M0) |
| `env.d.ts` | Tells TypeScript about Vite features (`import.meta.glob`, asset imports), the `__APP_VERSION__` constant and the `virtual:pack-index` module | done (M0, M2) |
| `tsconfig.json` | Root TypeScript config; only points to the three below | done (M0) |
| `tsconfig.app.json` | TypeScript rules for `src/` (browser code) | done (M0) |
| `tsconfig.node.json` | TypeScript rules for the config files (`vite.config.ts`, `eslint.config.ts`…) and `vite-plugins/` | done (M0, M2) |
| `tsconfig.vitest.json` | TypeScript rules for `tests/`; includes the browser types, because the tests import browser code (with fakes in place of the browser) | done (M0, M3) |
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
| `main.ts` | Loads the font (Patrick Hand, self-hosted) and the global styles, creates the Vue app, installs Pinia, mounts it | done (M0, M3) |
| `App.vue` | Shows the background layer (paper, or the team tint on Ready and Game end), the screen for the app screen or game phase (§2.4), the ☰ button (not during Play or on Game end), the menu and the "Leave game?" / "End this game?" dialogs; connects the Back button | done (M3) |

### `src/core/` (rules, pure TypeScript)
| File | What it does | Status |
|---|---|---|
| `types.ts` | Shapes of all data: `GameState`, `TurnState`, `Card`, `CardPack`, `PackInfo` (a pack without its cards), `GameSetup` (the Setup choices), `Team`, `GameRules`, `GamePhase`, the `Rng` random-source type… | done (M1, M2) |
| `random.ts` | `shuffle` (Fisher–Yates) and `randomInt`, always with a random source passed in | done (M1) |
| `deck.ts` | Card pool from packs without duplicate texts (case/accent-insensitive), random draw, move a card to the back | done (M1) |
| `rotation.ts` | Who plays next: teams alternate, players rotate, both across rounds | done (M1) |
| `engine.ts` | All game transitions: create game, start turn, guess, skip, time up, pause/resume, review, confirm, next round. Also `timeLeftMs` and `currentCard` for display | done (M1) |
| `scoring.ts` | Solved cards of a turn, points per team per round, totals, winner or draw | done (M1) |
| `setup.ts` | Setup rules: card counts the chosen packs can fill, team name cleanup and "same name" check, player limits, default packs (never adult ones), the reason Start is refused | done (M3) |
| `validation.ts` | Checks untrusted data: a pack file (fields, id format, card text length, duplicates), a saved game and its setup. Used by the pack index plugin, `packs.service` and `game.store` | done (M2) |

### `src/stores/`, `src/services/`, `src/composables/`
| File | What it does | Status |
|---|---|---|
| `stores/game.store.ts` | Holds the current app screen (`home` / `setup` / `game`), the game and the Setup choices it came from. Wraps every engine action, starts a game from the chosen packs, Play again, End game. Gives the screens the scores, the review list and its live points, and Setup the number of different cards in some packs. Saves on every change; on start it restores a saved game (pausing a running turn) | done (M2, M3) |
| `stores/settings.store.ts` | UI language, sound on/off, last Setup choices (only non-adult packs), first-launch and practice hint flags. Checks every saved value (team names with the rules of `core/setup.ts`) and saves on every change | done (M2) |
| `services/storage.service.ts` | Safe load/save/clear of localStorage (never throws); deletes a saved game written by a different app version and reports it as `outdated` (TECHNICAL §7.1) | done (M2) |
| `services/packs.service.ts` | Pack list from `virtual:pack-index`, packs for a language (else English), and loading a pack's cards on demand (each pack once, checked again) | done (M2) |
| `services/feedback.service.ts` | Generated sounds + vibration | planned (M4) |
| `services/wakeLock.service.ts` | Keeps the screen on during a turn | planned (M4) |
| `services/backGuard.service.ts` | Keeps one extra browser history entry outside Home, so the Back button calls the app instead of leaving the site (TECHNICAL §5.2). `App.vue` decides what Back does | done (M3) |
| `composables/useCountdown.ts` | The 3-2-1 number, the seconds left, the part of the turn left (for the timer ring) and "last 5 seconds", recomputed from the turn's timestamps on every clock tick; tells the store when the time is up | done (M3, early from M4) |
| `composables/useSetupForm.ts` | The Setup form: choices being edited (kept locally until Start), number of different cards in the chosen packs (counted when packs change), the problem message, Start | done (M3) |
| `composables/useSwipeCard.ts` | Drag, thresholds, commit/spring-back, keyboard arrows | planned (M4) |

### `src/screens/`, `src/overlays/`, `src/components/`
| File | What it does | Status |
|---|---|---|
| `screens/HomeScreen.vue` | "Three Rounds" in large letters (the logo comes in M7), Continue game (only with a saved game), New game (asks to discard a saved game first), the one-time "outdated save" note. Tutorial and Settings join in M6 | done (M3) |
| `screens/SetupScreen.vue` | Shows the Setup form of `useSetupForm` in white panels: two teams, 30/40/50 chips (options the packs can't fill are disabled), pack chips, the problem message, sticky Start | done (M3) |
| `screens/TurnReadyScreen.vue` | On the team tint: "Team B starts!" on the first turn, team pill, who describes, round badge and rule, cards left, both teams' scores, Start | done (M3) |
| `screens/TurnPlayScreen.vue` | Team pill and timer ring, round badge, the card stack (face down with the 3-2-1, then the card), Skip / Guessed (Skip disabled on the last card). Swipe and sounds come in M4 | done (M3) |
| `screens/TurnPausedScreen.vue` | The card face down with the timer ring on it, time left, Continue | done (M3) |
| `screens/TurnSummaryScreen.vue` | The review "End of turn": live "+N" in the team color, guessed cards as rows with a round tick to untick, "No cards guessed", sticky Confirm | done (M3) |
| `screens/RoundEndScreen.vue` | Both teams' points this round and in total, the next round's badge and rule, Next | done (M3) |
| `screens/GameEndScreen.vue` | On the winner's tint (paper on a draw): winner or draw, full score table, Play again, Home | done (M3) |
| `overlays/GameMenu.vue` | ☰ menu sheet: Home (game stays saved), End game. Tutorial, Try the controls and Sound on/off join in M4/M6 | done (M3) |
| `overlays/ConfirmDialog.vue` | Reusable "Are you sure?" dialog: title, message, safe choice left, confirming choice right (red when it deletes) | done (M3) |
| `overlays/PracticeOverlay.vue`, `TutorialOverlay.vue`, `SettingsOverlay.vue` | Practice mode, rules, settings | planned (M6) |
| `components/BaseButton.vue` | The app's one button: three looks (primary, secondary, danger), 48 px tap target, press-down effect | done (M3) |
| `components/RoundBadge.vue` | White pill: round icon + "Round 2 · one word only", optionally the rule in one line | done (M3) |
| `components/TeamPill.vue` | Team name with its icon (★ / ⚡) on the team's strong color, so a team is never shown by color alone | done (M3) |
| `components/TimerRing.vue` | Seconds left in a white circle whose ring, in the team color, empties as time runs out; red in the last 5 seconds | done (M3, early from M4) |
| `components/CardStack.vue` | The pile: white top card on two tilted cards, the card word (with `FitText`) and its pack; face down during the 3-2-1 and while paused, with a slot for what lies on the back. Swipe joins in M4 | done (M3), swipe planned (M4) |
| `components/FitText.vue` | Card word as big as possible (40 → 26 px, up to 3 lines, never cut off); fits again when the card or the font changes | done (M3, early from M5) |
| `components/ActionButtons.vue` | Round Skip (rose, ←) and Guessed (sage, ✓) buttons with labels under them | done (M3) |
| `components/TeamScores.vue` | Two team columns with labelled numbers (Ready: totals; Round end: this round and total) | done (M3) |
| `components/ScoreBoard.vue` | Game end table: a row per team, a column per round headed by its icon, total | done (M3) |
| `components/TeamFields.vue` | One team in Setup: team pill, name field and − n + player stepper (used with `v-model`) | done (M3) |
| `components/ChoiceChip.vue` | A toggle chip (radio or checkbox inside) for the Setup choices: card count and packs | done (M3) |
| `components/gameDisplay.ts` | Shared display data: the two team indexes, each team's icon, each round's icon and texts | done (M3) |

### Content and settings
| Folder / file | What it does | Status |
|---|---|---|
| `src/config/app.config.ts` | `APP_VERSION`, the build's version from `package.json`; the marker of the back guard's history entry | done (M2, M3) |
| `src/config/game.config.ts` | Game rules (turn 30 s, 3-2-1, 3 rounds), card count options, team limits, card text length, recommended pack size, how often the clock on screen ticks, the "last 5 seconds" warning, max lines of the card word | done (M2, M3) |
| `src/config/storage.config.ts` | localStorage keys for the game and the settings | done (M2) |
| `src/config/locales.config.ts` | Supported UI languages (`en`) and the default one | done (M2) |
| `src/config/swipe.config.ts`, `sounds.config.ts` | Swipe thresholds and timings; generated sounds and vibration patterns | planned (M4) |
| `src/i18n/index.ts` | `t()` helper: typed keys, `{placeholders}`, plural forms, fallback to English; current UI language | done (M2) |
| `src/i18n/locales/en.ts` | English UI texts, grouped by screen; the source every other language must match | done (M2, M3) |
| `src/packs/en/movies.json`, `famous-people.json` | The two starter card packs, 80 original cards each (see `docs/CONTENT.md`) | done (M2) |
| `src/styles/tokens.css` | Every color, size, font and duration of STYLE.md as CSS variables (font sizes in `rem`) | done (M3, early from M5) |
| `src/styles/base.css` | Reset, one centred full-height column inside the safe areas, touch settings, the team classes (`.team-0` / `.team-1` set the team colors), the background layer with its pattern, shared classes (`.screen`, `.screen-actions`, `.panel`, `.overlay-backdrop`…) | done (M3, early from M5) |
| `src/assets/backgrounds/floating-cards.svg` | Background pattern: a 240 px seamless tile of tilted card outlines, used as a CSS mask so a CSS variable colors it (STYLE §4.1) | done (M3, early from M5) |
| `public/logo-*.svg`, `public/icons/` | Logo masters and app icons | planned (M7) |

### `tests/`
| File | What it does | Status |
|---|---|---|
| `tests/core/helpers.ts` | Shared test tools: seeded random source, test rules and times, sample cards and packs, shortcuts to a running turn | done (M1) |
| `tests/core/random.test.ts`, `deck.test.ts`, `rotation.test.ts`, `scoring.test.ts` | Unit tests for the matching `core/` file | done (M1) |
| `tests/core/engine.turn.test.ts` | Engine, part 1: create game, countdown, guess, skip loop, last-card rule, time up, pause/resume maths | done (M1) |
| `tests/core/engine.review.test.ts` | Engine, part 2: review untick, Confirm, round end only after Confirm, reopened round, time left lost, next round, a full simulated game | done (M1) |
| `tests/core/setup.test.ts` | Setup rules: card counts that fit, team names (cleanup, same-name check), player limits, the too-many-players hint, default packs (never adult), reasons Start is refused | done (M3) |
| `tests/services/backGuard.service.test.ts` | Back guard on a fake browser history: one extra entry, Back calls the app, removed on Home, an entry left from before a reload | done (M3) |
| `tests/core/validation.test.ts` | Pack, saved-game and setup checks: valid data passes, each kind of mistake is caught | done (M2) |
| `tests/packs.test.ts` | Every real pack file is valid, matches its folder and file name, has a unique id and is in the pack index; v1 has 2 non-adult English packs of 60+ cards | done (M2) |
| `tests/i18n.test.ts` | Every language has all the texts of `en.ts`, none empty, same placeholders; `t()` placeholders, plurals and fallbacks | done (M2) |
| `tests/services/storage.service.test.ts` | Save/load, version check (`outdated`), corrupted or blocked storage never crashes | done (M2) |
| `tests/services/packs.service.test.ts` | Pack list, language fallback, lazy loading of cards (each pack once) | done (M2) |
| `tests/stores/settings.store.test.ts` | Defaults, bad saved values fall back to defaults, every change is saved and read back, last Setup choices never keep adult packs | done (M2) |
| `tests/stores/game.store.test.ts` | The M2 check: start a game, play turns, "reload", Continue (paused with the right time left), outdated and corrupted saves, Home, End game, Play again. Also what the screens show: card count for Setup, review list and points, scores | done (M2, M3) |
| `tests/support/memoryStorage.ts` | In-memory `localStorage` stand-ins (a working one and a broken one) for service and store tests | done (M2) |

---

## 4. Vue words used in this project

| Word | Meaning |
|---|---|
| **Component** | A `.vue` file with three parts: `<template>` (HTML), `<script setup>` (logic), `<style scoped>` (CSS that only affects this file) |
| **Props** | Data a parent component passes down to a child (read-only for the child) |
| **Emits** | Events a child sends up to its parent ("the card was swiped right") |
| **v-model / defineModel** | Two-way binding: the child shows a value and sends changes back to the parent in one go (`TeamFields` edits a team name owned by the Setup form) |
| **v-if / v-for** | Show an element only when a condition is true / repeat it for each item of a list |
| **`<component :is>`** | Shows whichever component a variable holds; `App.vue` uses it to show the screen of the current phase |
| **Slot** | A hole in a component that the parent fills with its own content (the label inside `BaseButton`). A **named slot** is one of several holes, filled with `<template #name>`: the back of the card in `CardStack` gets the 3-2-1 number on Play and the timer on Paused |
| **Template ref** | `ref="el"` on an element gives the script that real page element (after it's drawn), e.g. so `FitText` can measure whether the word fits |
| **onMounted / onUnmounted** | Lifecycle hooks: code run when a component appears on screen and when it goes away (start and stop the clock in `useCountdown`, the size watcher in `FitText`) |
| **Reactive / ref / computed** | Values Vue watches: when they change, the screen updates by itself |
| **Composable** | A reusable `useXxx()` function holding Vue logic (e.g. `useSwipeCard`) |
| **Store (Pinia)** | A shared object holding app state; any component can read it, only its actions change it |
| **watch** | Runs a function whenever a reactive value changes. The stores use it to save after every change (`flush: 'sync'` = right away, not at the next screen update) |
| **Virtual module** | A module that exists only inside the build (here `virtual:pack-index`): a Vite plugin writes its code instead of it coming from a file |
| **Vite** | The tool that runs the dev server and builds the final `dist/` folder |
