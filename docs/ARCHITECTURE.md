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
1. `components/CardStack.vue` uses `composables/useSwipeCard.ts` to follow the finger: the card moves and tilts, the stamp fades in, the card below rises.
2. Released far enough right (or flicked) → the swipe commits. A copy of the card (`FlyingCard`) starts flying off, sage dots burst, and `CardStack` emits `guessed`. The Guessed button and the → key do the same through `stack.fling('guessed')`.
3. `screens/TurnPlayScreen.vue` calls `gameStore.guess()`.
4. The store calls `core/engine.ts → guess(state, now)`, which returns a new state (card marked solved, next card on top, turn log updated). The action counts at that moment, not at the end of the flight, so a swipe just before 0 still counts.
5. The store replaces its state → `storage.service.ts` saves, and `composables/useGameFeedback.ts` sees one more "guessed" in the turn log and plays the chime (higher with the streak, `core/streak.ts`) and the vibration.
6. Vue redraws: the next card springs up from the pile and `ScorePop` floats a "+1" from the team pill. Input stays locked until the next card has landed, so one swipe counts once.

**Undo** takes the same road back. For a moment after the action, `TurnPlayScreen` asks the store on every clock tick whether it can be undone (`undoableAt(now)`, from `core/undo.ts`) and shows `UndoButton`. A tap calls `gameStore.undo()`: `core/undo.ts → undoLastAction(state, now)` puts the card back on top and removes the action from the turn log. Then `stack.comeBack()` makes the card fly back in from the side it left, and `useGameFeedback` sees a shorter log and plays the undo sound. Practice does the same with its own deck (`core/practice.ts`).

```mermaid
sequenceDiagram
    participant Finger
    participant Stack as CardStack + useSwipeCard
    participant Play as TurnPlayScreen
    participant Store as game.store
    participant Engine as core/engine
    participant Sound as useGameFeedback
    Finger->>Stack: drag right, release
    Stack->>Stack: flight + burst start, input locked
    Stack->>Play: emit guessed
    Play->>Store: guess()
    Store->>Engine: guess(state, now)
    Engine-->>Store: new state
    Store-->>Sound: state changed
    Sound->>Sound: chime + vibration
    Store-->>Stack: next card (springs up)
```

### 2.2 What happens on reload
1. `main.ts` starts the app; `stores/game.store.ts` asks `storage.service.ts` for a saved game.
2. `storage.service.ts` compares the save's app version with the running build. If they differ, it deletes the save and Home shows a one-time note (TECHNICAL §7.1).
3. The app opens on Home. If a valid save exists, Home shows **Continue game**.
4. Continue restores the saved phase. If the save was in the middle of a turn, the engine turns it into `turnPaused`; if it was in the 3-2-1 countdown, into `turnReady`.
5. `App.vue` shows the screen for that phase.

**An out-of-date copy reloads itself.** Several copies of the app can share one saved game: a second tab, or an older page of the same tab that Back brings back from the browser's memory exactly as it was left (two quick Back presses during a game can land there, TECHNICAL §5.2). Such a copy still shows its old screen, e.g. Setup with no game known, so Home would hide Continue. So `storage.service.ts` remembers what this copy last read or wrote. Whenever the page is shown again, `App.vue` asks whether another copy changed it meanwhile, and if so reloads the page (`pageVisibility.service.ts`). The reload then follows the steps above (TECHNICAL §7.1).

```mermaid
sequenceDiagram
    participant Game as Page playing the game
    participant Storage as localStorage
    participant Old as Older page (Setup, no game)
    Game->>Storage: saves the game on every change
    Note over Game,Old: Back twice: the browser shows the older page from its memory
    Old->>Storage: shown again: changed since I last read it?
    Storage-->>Old: yes
    Old->>Old: reloads → Home with Continue game
```

### 2.3 How card packs are found and loaded
Packs are JSON files in `src/packs/<lang>/`. Setup needs only their names and card counts; the cards are downloaded only for the packs actually used (TECHNICAL §6.3).

```mermaid
flowchart TD
    files[("src/packs/&lt;lang&gt;/*.json")] -->|read at build time| plugin["vite-plugins/packIndex.plugin.ts<br/>checks each pack with core/validation.ts"]
    plugin -->|"virtual:pack-index<br/>(every pack, without its cards)"| service["services/packs.service.ts"]
    files -->|"one small file per pack,<br/>downloaded only when used"| service
    service -->|"packsForLanguage<br/>(names, card counts, 18+ flag;<br/>secret packs only in secret mode)"| settings["stores/settings.store.ts<br/>packsOn / adultPacksOn: the packs switched on in Settings"]
    settings --> setup["Setup screen<br/>(plus the 18+ group)"]
    settings --> practice["Practice (usePractice)<br/>loads the cards itself, never 18+"]
    setup -->|Start| store["stores/game.store.ts → startGame"]
    service -->|"loadPacks(ids)<br/>(cards, checked again)"| store
    store -->|"buildCardPool + createGame<br/>(the drawn cards are copied into the game)"| engine["core/"]
```

### 2.4 What `App.vue` shows
`App.vue` reads `screen` from the game store (and the game's `phase`) and shows the matching screen. The overlays and the dialogs are its own local state (kept by `composables/useOverlays.ts`), on top of the screen: a list of the open overlays, the top one last, so Practice opened from the Tutorial closes back to the Tutorial. Home and Setup ask for an overlay with an event (`tutorial`, `settings`, `practice`); the ☰ menu does the same (only `tutorial`), and the Tutorial offers Practice only outside a game. The Back button closes the top one first (TECHNICAL §5.2).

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
    app -.->|"on top, not saved<br/>(useOverlays)"| overlays["GameMenu, TutorialOverlay, SettingsOverlay,<br/>PracticeOverlay, ConfirmDialog"]
    home -.->|"emit tutorial / settings"| overlays
    setup -.->|"emit practice"| overlays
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
    undo["undo.ts<br/>take back the last action"] --> engine
    undo --> deck
    types["types.ts<br/>shapes of all data"] -.-> engine & deck & rotation & scoring & random & undo
```

`engine.ts` is the file the store calls for actions, plus `undo.ts` for Undo (it uses the engine's "can a card be played now?" check); the store also turns `scoring.ts` into the scores, the review list and the live "+7" the screens show. `setup.ts` (Setup rules), `practice.ts` (the Practice deck) and `validation.ts` stand apart: they are used by the Setup form, Practice, the settings store and the pack plugin, not by the engine.

---

## 3. File map

### Root
| File | What it does | Status |
|---|---|---|
| `CLAUDE.md` | Working rules for Claude Code; loads the docs | done (specs) |
| `README.md` | What the game is, live link, how to run and deploy | done (M0) |
| `LICENSE` | GNU AGPL-3.0 licence for the code and card packs | done (M0) |
| `index.html` | HTML shell; Vite injects the app into it. Holds the description that search engines and shared links show (English only). `viewport-fit=cover` lets the layout use the safe areas of notched phones | done (M0, M3, link preview) |
| `package.json` / `package-lock.json` | Dependencies and npm scripts / exact installed versions (never edit the lock by hand) | done (M0) |
| `vite.config.ts` | Vite settings: `base` path `/ThreeRounds/` for GitHub Pages (one constant), Vue plugin, dev tools, pack index plugin, `@` → `src/` alias. Puts the `package.json` version into the build as `__APP_VERSION__`. PWA plugin added in M7 | done (M0, M2) |
| `vite-plugins/packIndex.plugin.ts` | Build-time plugin: reads every pack file, checks it, and creates the module `virtual:pack-index` (every valid pack without its cards). Invalid packs are skipped with a warning. In `npm run dev` it follows the pack files: a pack edited, added or deleted rebuilds the index and reloads the page | done (M2, i18n) |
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
| `main.ts` | Loads the font (Patrick Hand, self-hosted) and the global styles, creates the Vue app, installs Pinia, lets the settings follow the phone's language on the first start, mounts it | done (M0, M3, i18n) |
| `App.vue` | Shows the background layer (paper, or the team tint on Ready and Game end), the screen for the app screen or game phase (§2.4; each new screen fades in, the review slides up), the ☰ button (not during Play or on Game end), the open overlays (menu, Tutorial, Settings, Practice) and the "Leave game?" / "End this game?" dialogs, which `useOverlays` opens and closes. Starts the game sounds (`useGameFeedback`), pauses a turn when the page is hidden, and reloads the page when it is shown again out of date (another copy changed the saved data, §2.2) | done (M3, M4, M6, fix) |

### `src/core/` (rules, pure TypeScript)
| File | What it does | Status |
|---|---|---|
| `types.ts` | Shapes of all data: `GameState`, `TurnState`, `Card`, `CardPack`, `PackInfo` (a pack without its cards), `GameSetup` (the Setup choices), `Team`, `GameRules`, `GamePhase`, `ReviewCard` (a row of the review), `TimeUpCard` (the card on screen at 0, offered in the review), the `Rng` random-source type… | done (M1, M2, undo, last card) |
| `random.ts` | `shuffle` (Fisher–Yates) and `randomInt`, always with a random source passed in | done (M1) |
| `deck.ts` | Card pool from packs without duplicate texts (case/accent-insensitive), random draw, move a card to the back (of the game's deck of ids or Practice's deck of cards) and, for Undo, from the back to the top again | done (M1, M6, undo) |
| `rotation.ts` | Who plays next: teams alternate, players rotate, both across rounds | done (M1) |
| `engine.ts` | All game transitions: create game, start turn, guess, skip, time up, pause/resume, review, confirm, next round. Each Guessed or Skip makes the turn undoable once. Time up keeps the card on screen for the review, which can tick it. Also `timeLeftMs` and `currentCard` for display, and `playableTurn` (can a card be played now?), shared with `undo.ts` | done (M1, undo, last card) |
| `scoring.ts` | Solved cards of a turn (with the card on screen at 0 when ticked), the review list (each guessed card with its tick) and its last row (the card on screen at 0), points per team per round, totals, winner or draw | done (M1, last card) |
| `setup.ts` | Setup rules: the packs switched on in Settings (at least one non-adult pack stays on; the 18+ ones in their own list, which may be empty), the card count slider (a valid count, and where it ends for the chosen packs: their cards rounded down to a step), team name cleanup and "same name" check, a copy of both teams, player limits, default packs (never adult ones), the reason Start is refused | done (M3, M6, slider) |
| `practice.ts` | The Practice deck: the cards without those of the game in progress (compared by text), shuffled; Guessed and Skip both send the card to the back and count; Skip refused on the last card; the last action can be undone for a moment (`UNDO_WINDOW_MS`), as in a game | done (M6, undo) |
| `streak.ts` | Guesses in a row at the end of a turn's log (since the last Skip). Feedback only: the chime rises with it; it never scores | done (M4) |
| `undo.ts` | Undo (GAMEPLAY §4.3): the action Undo would take back now (the last Guessed or Skip, once, within the game's Undo time, only while cards can be played) and taking it back: the card returns to the top of the deck and the action leaves the turn log | done (undo) |
| `validation.ts` | Checks untrusted data: a pack file (fields, id format, card text length, duplicates), a saved game and its setup. Used by the pack index plugin, `packs.service` and the game store's `savedGame.ts` | done (M2) |

### `src/stores/`, `src/services/`, `src/composables/`
| File | What it does | Status |
|---|---|---|
| `stores/game.store.ts` | Holds the current app screen (`home` / `setup` / `game`), the game and the Setup choices it came from. Wraps every engine action and Undo (`undoableAt`, `undo`), starts a game from the chosen packs, Play again, End game. Gives the screens the scores, the review list, the card on screen at 0 and the live points, whether an 18+ pack is in play, and Setup the number of different cards in some packs. Saves on every change; on start it restores the saved game (`savedGame.ts`) | done (M2, M3, M6, undo, last card) |
| `stores/savedGame.ts` | The game store's saved game: its shape, the check of what was read back, the restore at start (a running turn is paused, a corrupted save deleted, an outdated one reported) and the copy of the Setup choices kept with it | done (refactor) |
| `stores/settings.store.ts` | UI language (the phone's on the very first start; also set as the page's language), sound on/off (passed on to `feedback.service`), the packs switched off in Settings (and `packsOn`, the card language's packs that are on; `adultPacksOn`, its 18+ packs that are on), secret mode (whether secret packs are offered), last Setup choices (only non-adult packs), first-launch and silent-mode hint flags. Checks every saved value (team names with the rules of `core/setup.ts`) and saves on every change | done (M2, M4, M6, i18n) |
| `services/storage.service.ts` | Safe load/save/clear of localStorage (never throws); deletes a saved game written by a different app version and reports it as `outdated` (TECHNICAL §7.1). Remembers what this copy of the app last read or wrote, so `savedDataChangedElsewhere()` tells when another copy (a second tab, an older page) changed it | done (M2, fix) |
| `services/packs.service.ts` | Pack list from `virtual:pack-index`, packs for a language (else English; secret packs only when unlocked), and loading a pack's cards on demand (each pack once, checked again) | done (M2) |
| `services/feedback.service.ts` | Plays the sounds of `sounds.config.ts` with the Web Audio API (at any pitch, for the streak) and vibrates; wakes the audio on every tap while it isn't running (phones allow sound only after a tap, and iPhones put it back to sleep after a call or an app switch); silent when Sound is off | done (M4) |
| `services/wakeLock.service.ts` | Keeps the screen on during a turn (asks again when the page comes back); fails silently | done (M4) |
| `services/pageVisibility.service.ts` | Calls the app when the page goes to the background (screen locked, other app, closing) and when it is shown again (back from the background, or brought back by Back / Forward from the browser's memory); reloads the page | done (M4, fix) |
| `services/backGuard.service.ts` | Keeps one extra browser history entry outside Home (and on Home while an overlay is open), so the Back button calls the app instead of leaving the site (TECHNICAL §5.2). `App.vue` decides when it's needed and what Back does | done (M3) |
| `services/language.service.ts` | The phone's languages, most preferred first (read once at start), and the page's language (`<html lang>`, for screen readers) | done (i18n) |
| `composables/useCountdown.ts` | The 3-2-1 number, the seconds left, the part of the turn left (for the timer ring) and "last 5 seconds", recomputed from the turn's timestamps on every clock tick, and the clock itself (for Undo's time); tells the store when the time is up | done (M3, early from M4, undo) |
| `composables/useSetupForm.ts` | The Setup form: choices being edited (kept locally until Start) among the packs switched on and, once the age is confirmed, the 18+ packs switched on; number of different cards in the chosen packs (counted when packs change), the slider's end and the card count really used (the choice is kept, so it comes back with more packs), the problem message, Start. A team name nobody typed ("Team A") is shown in the current language | done (M3, M6, i18n, slider) |
| `composables/usePractice.ts` | Practice: loads the cards of the packs switched on (never 18+), leaves out the game's cards, keeps the practice deck while Practice is open, plays each action's sound (the chime rising with the streak) and vibration; Undo, with a clock of its own that hides the button when its time is up | done (M6, undo) |
| `composables/useSwipeCard.ts` | The swipe with Pointer Events: follows the finger, ignores vertical drags, decides commit or spring back (`decideSwipe`, tested), locks input until the next card has landed; buttons and ← / → keys go through the same `fling` | done (M4) |
| `composables/useGameFeedback.ts` | Compares the game before and after each store action and plays its sound and vibration: guessed (chime rising with the streak), skipped, undo, time up, review tick (also of the card on screen at 0), round end, game end | done (M4, undo, last card) |
| `composables/useOverlays.ts` | App.vue's overlays and dialogs: the list of open overlays (top one last), the "Leave game?" / "End this game?" dialog, opening one from the ☰ menu, leaving or ending the game; everything closes when the screen changes. Decides what the Back button does and when `backGuard.service` must catch it (TECHNICAL §5.2) | done (refactor) |

### `src/screens/`, `src/overlays/`, `src/components/`
| File | What it does | Status |
|---|---|---|
| `screens/HomeScreen.vue` | "Three Rounds" in large letters (the logo comes in M7), the tagline saying what the game is and for how many players, Continue game (only with a saved game), New game (asks to discard a saved game first), Tutorial, a small Settings link, lifted off the bottom edge; the first-launch note, the one-time "outdated save" note. Counts the taps on the name that turn secret mode on (GAMEPLAY §3.2). Asks `App.vue` for the Tutorial and Settings | done (M3, M4, M6, tagline, secret packs) |
| `screens/SetupScreen.vue` | Shows the Setup form of `useSetupForm` in white panels: two teams, pack chips (`PackLabel`), the 18+ group behind the age confirmation, then the number of cards below them (a `RangeSlider` that ends where the packs do, the number next to the heading, how many cards the packs have when they limit it), Try the controls, the problem message, sticky Start | done (M3, M6, slider) |
| `screens/TurnReadyScreen.vue` | On the team tint: "Team B starts!" on the first turn, team pill, who is the clue-giver, round badge and rule, cards left, "18+" if an adult pack is in play, both teams' scores, the swipe hint (and the silent-mode hint once), Start | done (M3, M4, M6) |
| `screens/TurnPlayScreen.vue` | Team pill with "+1" pops and timer ring, round badge with the Undo button under the timer, the swipeable card stack (face down with the 3-2-1, then the card), Skip / Guessed (which make the card fly). Plays the 3-2-1 and last-seconds sounds; keeps the screen on | done (M3, M4, undo) |
| `screens/TurnPausedScreen.vue` | The card face down with the timer ring on it, time left, Continue | done (M3) |
| `screens/TurnSummaryScreen.vue` | The review "End of turn": live "+N" in the team color, guessed cards as rows (`ReviewCardRow`) with a round tick to untick, "No cards guessed", then the card on screen at 0, face down until the clue-giver taps it, then unticked, under a line saying to tick it only if it was guessed in time; sticky Confirm | done (M3, last card, face down) |
| `screens/RoundEndScreen.vue` | Both teams' points this round and in total, the next round's badge and rule, Next | done (M3) |
| `screens/GameEndScreen.vue` | On the winner's tint (paper on a draw): winner or draw, full score table, Play again, Home | done (M3) |
| `overlays/GameMenu.vue` | ☰ menu sheet: Tutorial, Sound on/off, Home (game stays saved), End game | done (M3, M4, M6) |
| `overlays/ConfirmDialog.vue` | Reusable "Are you sure?" dialog: title, message, safe choice left, confirming choice right (red when it deletes) | done (M3) |
| `overlays/TutorialOverlay.vue` | The short rules in a sheet, one section each with a heading and icon (the goal, the clue-giver, the three round badges with their rules, swiping and Undo, when the timer hits 0), Back, and Try the controls when opened outside a game (`withPractice`) | done (M6, undo, clearer rules) |
| `overlays/SettingsOverlay.vue` | Settings sheet: UI language chips, Sound switch, a switch per card pack (`PackLabel`; the last one on can't be switched off), an "18+ packs" group with a switch per adult pack (all may be off; Setup's 18+ group offers only those on), Done | done (M6, i18n) |
| `overlays/PracticeOverlay.vue` | Practice, full screen like the Play screen: ribbon, counters, swipe hint with Undo under the counters, the real `CardStack` (with the hand hint on the first card) and `ActionButtons`, Stop practice. Its logic is `usePractice` | done (M6, undo) |
| `components/BaseButton.vue` | The app's one button: four looks (primary, secondary, danger, and a small underlined link), 48 px tap target, press-down effect | done (M3, M6) |
| `components/BottomSheet.vue` | The sheet of the menu, Tutorial and Settings: slides up over the dimmed screen, title and ✕, content that scrolls, optional bottom actions (a named slot) | done (M6) |
| `components/RangeSlider.vue` | A slider for a number with its two ends written under it (Setup: number of cards), built on a real range input; its track fills in ink up to the knob | done (slider) |
| `components/ToggleSwitch.vue` | An on/off switch with its label, built on a real checkbox; shows the real state again if the change is refused | done (M6) |
| `components/AdultPill.vue` | The discreet "18+" pill (`PackLabel`, Ready screen) | done (M6) |
| `components/PackLabel.vue` | A card pack's label: name, "18+" pill for an adult pack, card count (dimmed). Inside the pack chips of Setup and the pack switches of Settings | done (refactor) |
| `components/RoundBadge.vue` | White pill: round icon + "Round 2 · one word only", optionally the rule in one line | done (M3) |
| `components/TeamPill.vue` | Team name with its icon (★ / ⚡) on the team's strong color, so a team is never shown by color alone | done (M3) |
| `components/TimerRing.vue` | Seconds left in a white circle whose ring, in the team color, empties as time runs out; red with a beat each second in the last 5 seconds | done (M3, M4) |
| `components/CardStack.vue` | The pile: the swipeable top card (`useSwipeCard`) on two tilted cards, the lower one rising as the top one is dragged; a `FlyingCard` for each swiped card (removed after its flight); the next card springing up; the burst. Draws the shape of every card of the pile. Face down during the 3-2-1 and while paused, with a slot for what lies on the back. `fling()` lets the buttons swipe; `comeBack()` flies the card back in after an Undo. In Practice, the looping hand hint | done (M3, M4, M6, undo) |
| `components/FlyingCard.vue` | The copy of a swiped card flying off to its side from where the finger let it go, its stamp slamming in (a fade with Reduce motion). Its card shape comes from `CardStack` | done (refactor) |
| `components/CardFace.vue` | One card's face: the word (`FitText`), its pack, the Guessed / Skip stamps (fading in with the drag, slamming in on a flying card, coming and going with the Practice hint) | done (M4, M6) |
| `components/GuessBurst.vue` | Sage dots and rings bursting from a guessed card, in random directions | done (M4) |
| `components/ReviewCardRow.vue` | One card of the review: its text and a round tick (sage when it counts). Unticked: struck through for a guessed card taken back, an empty tick for the card on screen at 0 (`optional`) | done (last card) |
| `components/ScorePop.vue` | Wraps the team pill on Play: "+1" floating up and a bump on each guess (none when an Undo lowers the count) | done (M4, undo) |
| `components/UndoButton.vue` | The quiet round Undo (Play, Practice): shown for a moment after each action, a thin ring emptying until it goes; its place stays reserved, so nothing moves. The white disk and its rings are one SVG drawing, so they always stay round and share their centre | done (undo, fix) |
| `components/FitText.vue` | Card word as big as possible (40 → 26 px, up to 3 lines, never cut off); fits again when the card or the font changes | done (M3, early from M5) |
| `components/ActionButtons.vue` | Round Skip (rose, ←) and Guessed (sage, ✓) buttons with labels under them | done (M3) |
| `components/TeamScores.vue` | Two team columns with labelled numbers (Ready: totals; Round end: this round and total) | done (M3) |
| `components/ScoreBoard.vue` | Game end table: a row per team, a column per round headed by its icon, total | done (M3) |
| `components/TeamFields.vue` | One team in Setup: team pill, name field and − n + player stepper (used with `v-model`) | done (M3) |
| `components/ChoiceChip.vue` | A toggle chip (radio or checkbox inside) for choices: the packs in Setup, the language in Settings | done (M3, M6) |
| `components/gameDisplay.ts` | Shared display data: the two team indexes, each team's icon, each round's icon and texts | done (M3) |

### Content and settings
| Folder / file | What it does | Status |
|---|---|---|
| `src/config/app.config.ts` | `APP_VERSION`, the build's version from `package.json`; the marker of the back guard's history entry | done (M2, M3) |
| `src/config/game.config.ts` | Game rules (turn length, 3-2-1, number of rounds, how long an action can be undone), card count slider (its ends, step and default; the minimum is also the minimum to start), team count and limits, card text length, recommended pack size, ms per second, how often the clock on screen ticks, the "last 5 seconds" warning, max lines of the card word, the taps for secret mode | done (M2, M3, slider, undo) |
| `src/config/storage.config.ts` | localStorage keys for the game and the settings | done (M2) |
| `src/config/locales.config.ts` | Supported UI languages (`en`, `it`) and the default one | done (M2, i18n) |
| `src/config/swipe.config.ts` | When a drag counts (35% of the width or a fast flick), how the card moves (1° per 14 px, flight), the swipe animation timings, the burst and "+1" settings | done (M4) |
| `src/config/sounds.config.ts` | Every generated sound as a few notes (wave, pitch, timing, volume), the streak steps, the vibration lengths | done (M4, undo) |
| `src/i18n/index.ts` | `t()` helper: typed keys, `{placeholders}`, plural forms, fallback to English; current UI language; `localeName()`, each language's own name for Settings; `matchLocale()`, the UI language for the phone's languages; `isDefaultTeamName()` | done (M2, M6, i18n) |
| `src/i18n/locales/en.ts` | English UI texts, grouped by screen; the source every other language must match | done (M2, M3, M6) |
| `src/i18n/locales/it.ts` | Italian UI texts, same keys as `en.ts` | done (i18n) |
| `src/packs/en/movies.json`, `famous-people.json`, `animals.json` | The non-adult English card packs, original cards (Movies and Animals 120, Famous people 111) (see `docs/CONTENT.md`) | done (M2, M6) |
| `src/packs/en/after-dark.json` | The first 18+ pack (`"adult": true`): dating, wild nights out and a little kink, 75 cards that non-native speakers know too (no English idioms). Only through Setup's 18+ group, never in Practice | done (M6) |
| `src/packs/it/movies.json` | Italian Movies ("Film"): the 120 films of `en/movies.json` with the same card ids, under their Italian titles. | done (i18n) |
| `src/packs/it/famous-people.json`, `animals.json`, `after-dark.json` | The other English packs in Italian ("Personaggi famosi", "Animali", and the 18+ "Dopo mezzanotte"). Same card ids as in English; some cards are replaced by Italian ones, with ids from 201 (see `docs/CONTENT.md` §2) | done (Italian packs) |
| `src/packs/it/mangoh.json` | Secret pack (`"secret": true`, GAMEPLAY §3.2) that exists only in Italian: programming, plus the places, courses and names of a group of computer science students in Romagna | done (mangoh) |
| `src/styles/tokens.css` | Every color, size, font and duration of STYLE.md as CSS variables (font sizes in `rem`), plus the motion values (easings, scales and distances of the swipe effects, the Practice hint) | done (M3, M4, M6, undo) |
| `src/styles/base.css` | Reset, one centred full-height column inside the safe areas, touch settings, nothing wider than the screen (so a flying card never makes the phone zoom out), the team classes (`.team-0` / `.team-1` set the team colors), the background layer with its pattern, shared classes (`.screen`, `.screen-actions`, `.panel`, `.section-title`, `.overlay-backdrop`…) | done (M3, early from M5, fix) |
| `src/assets/backgrounds/floating-cards.svg` | Background pattern: a 240 px seamless tile of tilted card outlines, used as a CSS mask so a CSS variable colors it (STYLE §4.1) | done (M3, early from M5) |
| `public/logo-*.svg`, `public/icons/` | Logo masters and app icons | planned (M7) |

### `tests/`
| File | What it does | Status |
|---|---|---|
| `tests/core/helpers.ts` | Shared test tools: seeded random source, test rules and times, sample cards and packs, shortcuts to a running turn | done (M1) |
| `tests/core/random.test.ts`, `deck.test.ts`, `rotation.test.ts`, `scoring.test.ts` | Unit tests for the matching `core/` file (scoring also checks the review list and the card on screen at 0) | done (M1, undo, last card) |
| `tests/core/undo.test.ts` | Undo: a guess and a skip taken back, only the last action and once, the time limit, nothing during the 3-2-1, after 0, after the last card or while paused | done (undo) |
| `tests/core/engine.turn.test.ts` | Engine, part 1: create game, countdown, guess, skip loop, last-card rule, time up, pause/resume maths | done (M1) |
| `tests/core/engine.review.test.ts` | Engine, part 2: review untick, the card on screen at 0 (kept, ticked, solved on Confirm, ending the round when it was the last card), Confirm, round end only after Confirm, reopened round, time left lost, next round, a full simulated game | done (M1, last card) |
| `tests/core/streak.test.ts` | Guess streak: counts guesses in a row, starts again after a Skip | done (M4) |
| `tests/core/practice.test.ts` | Practice deck: leaves out the game's cards, loops forever, counts, refuses Skip on the last card, Undo (counters and streak as before, once, time limit) | done (M6, undo) |
| `tests/composables/useSwipeCard.test.ts`, `useGameFeedback.test.ts` | When a released drag counts (distance, flick, wrong-way flick); the chime pitch rising with the streak and its limit | done (M4) |
| `tests/core/setup.test.ts` | Setup rules: valid card counts and the slider's end for any number of cards, team names (cleanup, same-name check), the teams copy, player limits, the too-many-players hint, default packs (never adult), packs switched on and off (at least one stays on; 18+ packs in their own list, all may be off), reasons Start is refused | done (M3, M6, i18n) |
| `tests/services/backGuard.service.test.ts` | Back guard on a fake browser history: one extra entry, Back calls the app, removed on Home, an entry left from before a reload | done (M3) |
| `tests/services/language.service.test.ts` | Phone languages and page language on a fake browser | done (i18n) |
| `tests/core/validation.test.ts` | Pack, saved-game and setup checks: valid data passes, each kind of mistake is caught | done (M2) |
| `tests/packs.test.ts` | Every real pack file is valid, matches its folder and file name, has a unique id and is in the pack index; v1 has 2 non-adult English packs of 60+ cards | done (M2) |
| `tests/i18n.test.ts` | Every language has all the texts of `en.ts`, none empty, same placeholders; `t()` placeholders, plurals (also Italian ones) and fallbacks; matching the phone's language; default team names | done (M2, i18n) |
| `tests/services/storage.service.test.ts` | Save/load, version check (`outdated`), corrupted or blocked storage never crashes, changes made by another copy of the app are noticed (two copies of the service) | done (M2, fix) |
| `tests/services/packs.service.test.ts` | Pack list, language fallback, secret packs left out until unlocked, lazy loading of cards (each pack once) | done (M2) |
| `tests/stores/settings.store.test.ts` | Defaults, bad saved values fall back to defaults, every change is saved and read back, packs switched off and on (the last one stays on; 18+ packs all may be off, kept after a reload), last Setup choices never keep adult packs, the phone's language only on the first start, Italian packs only in Italian, secret packs hidden until unlocked (every language, kept after a reload), any card count of the slider kept | done (M2, M6, i18n, slider) |
| `tests/stores/game.store.test.ts` | The M2 check: start a game, play turns, "reload", Continue (paused with the right time left), outdated and corrupted saves, Home, End game, Play again. Also what the screens show: card count for Setup, review list and points, scores, "18+ in play" (kept by Play again, never remembered), Undo through the store (saved like any change), the card on screen at 0 in the review | done (M2, M3, M6, undo, last card) |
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
| **`:key`** | Tells Vue which element is which. In a `v-for`, each item needs a different key (each "+1" of `ScorePop` gets its own number). On a single element, a new key makes Vue throw the old element away and build a new one, which restarts its CSS animations: a new action gives `UndoButton` a fresh ring, a new card gives `CardStack` a fresh entrance |
| **`<component :is>`** | Shows whichever component a variable holds; `App.vue` uses it to show the screen of the current phase |
| **Slot** | A hole in a component that the parent fills with its own content (the label inside `BaseButton`). A **named slot** is one of several holes, filled with `<template #name>`: the back of the card in `CardStack` gets the 3-2-1 number on Play and the timer on Paused |
| **Template ref** | `ref="el"` on an element gives the script that real page element (after it's drawn), e.g. so `FitText` can measure whether the word fits |
| **defineExpose** | Lets a parent call a function of its child through a template ref: `TurnPlayScreen` calls `stack.fling('guessed')` on `CardStack` when the button is tapped |
| **Event modifiers** | Small extras after an event name: `@click.self` reacts only to a click on the element itself, not inside it (the dimmed part around a sheet closes it); `@click.capture` sees a click before the buttons inside do (any tap on the Home buttons hides the first-launch note) |
| **`$slots`** | In a template, the slots the parent actually filled: `BottomSheet` shows its bottom actions row only when the parent gave it `#actions` |
| **Class on a component** | A `class` written on a component (`<FlyingCard class="flying">`) lands on the component's outer element, and the parent's `<style scoped>` reaches that outer element too (never the elements inside it). `CardStack` uses this to give each `FlyingCard` the card shape it draws for the whole pile |
| **Multi-root component** | A template with several elements side by side and no wrapper around them: `PackLabel` puts the pack name, the "18+" pill and the card count straight into the chip or switch that holds it |
| **readonly** | `readonly(someRef)` hands out a ref that can be read but not changed: `useOverlays` gives `App.vue` the open dialog this way, so only its own functions change it |
| **`<Transition>`** | Adds CSS classes (`*-enter-from`, `*-enter-active`…) while an element appears or goes away, so CSS can animate it; `App.vue` fades each new screen in |
| **onMounted / onUnmounted** | Lifecycle hooks: code run when a component appears on screen and when it goes away (start and stop the clock in `useCountdown`, the size watcher in `FitText`) |
| **Reactive / ref / computed** | Values Vue watches: when they change, the screen updates by itself |
| **Composable** | A reusable `useXxx()` function holding Vue logic (e.g. `useSwipeCard`) |
| **Store (Pinia)** | A shared object holding app state; any component can read it, only its actions change it |
| **watch** | Runs a function whenever a reactive value changes. The stores use it to save after every change (`flush: 'sync'` = right away, not at the next screen update) |
| **Virtual module** | A module that exists only inside the build (here `virtual:pack-index`): a Vite plugin writes its code instead of it coming from a file |
| **Vite** | The tool that runs the dev server and builds the final `dist/` folder |
