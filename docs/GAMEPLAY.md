# Three Rounds — Gameplay Specification

> Status: **v1.0 — ready for implementation**.
> Audience: the developer (human) and Claude Code. This file is the source of truth for *what* the game does.
> Companion docs: `docs/TECHNICAL.md` (how it's built), `docs/STYLE.md` (how it looks, moves and sounds).
> Every number in this file is a default and lives in `src/config/game.config.ts`, never hard-coded.

---

## 1. The game in one paragraph

Two teams play on one phone, passing it around. A deck of cards (words or names) is drawn from the selected card packs. In each turn, one player of the active team, the **clue-giver**, has **30 seconds** to make teammates guess as many cards as possible, swiping each card right (guessed) or left (skip). The **same deck** is played in three rounds with increasingly strict rules: free description, then one word only, then mime only. Each guessed card is worth 1 point. After round 3, the team with more points wins.

---

## 2. Scope

### Version 1 (this spec)
- One game mode, two teams.
- Players are **not named**. The app counts players per team and tells the phone holder which player number is the clue-giver next (§4.2).
- Cards come only from card packs, drawn fully at random.

### Later (not in v1, but the design must not block them)
- Player names and end-of-game player statistics. (v1 already records which player number described each card, so this is mostly UI work.)
- Custom words typed by players at the start.
- Other game modes.

---

## 3. Setup

| Setting | Options | Default |
|---|---|---|
| Card language | Not shown in setup for now: always the UI language, or English if that language has no packs (TECHNICAL §6) | UI language, else English |
| Card packs | One or more packs of the card language that are switched on in Settings (§9) | Last used **non-adult** packs, else all non-adult packs switched on |
| Number of cards | A slider from 20 to 50, in steps of 5, limited by the chosen packs | Last used, else **40** |
| Players in Team A | 2–8 | Last used, else 2 |
| Players in Team B | 2–8 | Last used, else 2 |
| Team names | Editable text, 1–16 characters | Last used, else "Team A" / "Team B" (from i18n). A default name follows the UI language ("Squadra A" in Italian) |
| Turn duration | Not shown in setup; 30 s in config | 30 s |

Rules:
- **Players:** min 2 per team (4 total), max 8 per team (16 total). From 13 players up, show a soft hint: "Recommended up to 12 players". **Teams may be uneven** (e.g. 4 vs 3).
- **Team names:** empty names fall back to the default; the two names can't be identical (names that differ only in upper/lower case, accents or spaces count as identical).
- **Cards available:** the slider ends at what the selected packs (after removing duplicates) can fill, rounded down to a step of 5 (packs with 43 different cards → up to 40), never above 50. When the slider is shorter than 50, a line says how many different cards the packs have. If the players chose more than the packs can fill, the slider shows the largest count that fits, and their choice comes back when they select more packs.
- **Too few cards:** with 20 to 24 different cards, the slider can't move (20 cards). With fewer than 20, or no pack selected, the slider is greyed out and stays as it was (so it doesn't jump when a pack is selected again), Start is unavailable and a message explains why.
- **Starting team:** chosen at random and announced on the first Ready screen ("Team B starts!").
- **Drawing:** N cards drawn fully at random from the combined selected packs. No memory of previous games.

### 3.1 Adult (+18) packs
Some packs contain adult content. They're marked `"adult": true` in their file (TECHNICAL §6.2).
- In setup, adult packs are listed in a separate, **collapsed** group "18+ packs", with an "18+" marker on each.
- Opening the group asks: **"These packs contain adult content. Confirm that all players are 18 or older."** (Confirm / Cancel). Cancel keeps the group closed; after Confirm it stays open until Setup is left.
- The group lists the card language's adult packs that are **switched on in Settings** (§9). When there is none (the language has no adult pack, or all are switched off: a "family mode"), the group isn't shown.
- Switching an adult pack on in Settings never selects it and never confirms the age: it only lets Setup's 18+ group offer it.
- The confirmation is **never saved**. Every new setup starts with the group collapsed and no adult pack selected, so a later family game on the same phone never shows adult cards by surprise.
- **Play again** at the end of a game (same group of players, straight away) keeps the same packs, including confirmed adult packs, without asking again.
- While an adult pack is in play, the Ready screen shows a small "18+" marker.
- Practice mode never uses adult packs.

### 3.2 Secret packs and secret mode
Some packs are only for people who know about them. They're marked `"secret": true` in their file (TECHNICAL §6.2).
- Until secret mode is on, a secret pack is hidden everywhere: Setup, Settings and Practice behave as if it didn't exist, also for players who used it before it became secret.
- **Turning it on**, like a phone's developer mode: tap the name "Three Rounds" on Home `SECRET_UNLOCK_TAPS` times (`game.config.ts`). The first taps show nothing; the last ones are counted down ("2 more taps…"); then "Secret mode on: all secret packs unlocked!". Leaving Home starts the count again.
- It unlocks the secret packs of **every language at once**, whatever the current one. The message never lists them.
- It is saved on the phone for good. From then on, secret packs are like any other: a switch in Settings, a choice in Setup. An 18+ secret pack still follows all of §3.1.
- Tapping the name again later only says that secret mode is already on.
- Hidden, not private: the repo is public and the pack files are part of the site.

---

## 4. Turn structure

### 4.1 Rounds
The same N cards are used in all three rounds. At the start of each round all cards go back into the deck and are **reshuffled**.

| Round | Rule for the clue-giver |
|---|---|
| 1 | **Free description:** any words except the card's words (or parts or translations of them). No miming, no gestures |
| 2 | **One word only:** exactly one word per card, and, as in round 1, never the card's words (or parts or translations of them). No miming, no gestures |
| 3 | **Mime only:** no words, no sounds |

Who does what in a turn:
- The **clue-giver** ("suggeritore" in Italian) holds the phone and is the only one who sees the card. The name fits all three rounds, also when they mime.
- **Only the clue-giver's own team guesses.** The other team watches for broken rules.
- **Unguessed words stay secret.** A skipped card, or the one on screen at 0, comes back later, so the clue-giver never says its word: it would help the other team.

The round rule is shown on the Ready screen before every turn and in small text during the turn.

### 4.2 Turn order
- Teams alternate: A, B, A, B… The order **continues across rounds**: if Team A played the last turn of round 1, Team B plays the first turn of round 2.
- Within a team, players describe in rotation: Player 1, 2, 3… then back to 1. Each team's rotation also continues across rounds, so everyone describes about equally often. With uneven teams, the smaller team's players simply describe more often.
- The Ready screen shows the team and **"Clue-giver: Player 2"**, the round rule, the cards left in the deck, the scores, and a big **Start** button.
- Players decide among themselves who is "Player 1, 2, 3…" (e.g. seating order). The app only counts.

### 4.3 During a turn
1. Tap **Start** → short **3-2-1** countdown (the timer does not run yet), then the first card appears and the timer starts.
2. Main controls: **swipe the card like in Tinder**, or tap the equivalent buttons below it (STYLE §5):
   - **Swipe right / ✓ Guessed**: the card is marked as solved this turn and the next card appears.
   - **Swipe left / ← Skip**: the card goes to the **back of the deck** and the next card appears. Unlimited skips; skipped cards come back once the deck has gone round. If only **one** card is left, Skip does nothing and a left swipe springs back.
   - Every action plays its own sound, so the other players can follow what's happening without seeing the screen (STYLE §7).
3. **Undo, for a moment.** Right after a Guessed or a Skip, a small round **Undo** button appears under the timer for a moment (`UNDO_WINDOW_MS` in `game.config.ts`); a thin ring around it empties meanwhile. A tap takes back that one action: the card comes back on top (a guessed card no longer counts) and can be played again; the timer keeps running. Only the **last** action, and only **once**: the button goes after the tap or when its time is up, and the next action brings a fresh one (for that action only). There is nothing to undo once the turn is over: not after 0, and not the guess of the last card, which ends the turn; the review fixes those (§5).
4. **No manual pause button.** The game pauses automatically only if the page goes to background or reloads (TECHNICAL §7.2).
5. Last 5 seconds: tick sound and timer color change. At 0: time-up sound + vibration (where supported).
6. The turn ends when **time runs out** or **the deck becomes empty**. When time runs out, the card on screen goes to the **back of the deck** unsolved, so the next team doesn't start on a card whose clues everyone just heard. A guess counts only if the team said it before 0. Often the team guesses that last card just in time but the swipe comes too late: the review offers it, unticked, and the players tick it if it was guessed before 0 (§5.1; stated in the Tutorial).

### 4.4 Rules not enforced by the app
The app can't tell whether a clue-giver broke a rule. The players judge:
- A clue-giver who breaks the round's rule must **skip** that card (it comes back later in the round).
- If the team guessed it anyway, they untick it in the review (§5).

---

## 5. Mistakes and corrections (key UX)

Principle: **a point is a card.** A correction never "removes a point"; it **un-solves a card**, which goes back into the deck to be played again later in this round. The score is always computed from solved cards, never edited by hand.

| Situation | How it's fixed |
|---|---|
| Card marked Guessed by accident (wrong swipe or tap) | Tap **Undo** right away: the card is back on top (§4.3). Noticed later: untick it in the **review**. It goes back to the deck but can't be played again in this turn: that is the small penalty for the mistake |
| Card skipped by accident (the team had guessed it) | Tap **Undo** right away: the card is back on top and can be marked Guessed. Otherwise nothing to fix: it comes back when the deck goes round |
| Clue-giver broke the rule (said the word, used gestures in round 1 or 2, spoke in round 3…) and the team guessed it | Untick the card in the **review** |
| The team guessed the last card before 0, but the swipe came too late | Tick that card in the **review** (§5.1) |

During the turn, **Undo** takes back only the last action, and only for a moment after it (§4.3): enough to fix a slip of the thumb, too short to reopen arguments while the clock runs. Anything noticed later is fixed in the review.

### 5.1 Review screen (`turnSummary` phase), after every turn
- Lists every card solved in this turn, each with a ✓ toggle. Tap to untick → the card will return to the deck. Tap again to re-tick.
- Below the list, when the turn ended because time ran out: the **card that was on screen at 0**, unticked, with one line: "Time ran out on this card. Tick it only if your team guessed it before 0. If not, keep it secret: it comes back later." The card is **face down** until the clue-giver taps it ("Clue-giver only: tap to see"), so nobody reads the secret word by accident; then it can be ticked. Ticked, it counts like a guessed card (on Confirm it leaves the deck; if it was the round's last card, the round ends). Unticked, it stays at the back of the deck. There is no such card when the turn ended because the deck ran out.
- Shows the live total for the turn ("Team A: +7").
- **Confirm** button. Points are only added to the score on Confirm; until then nothing is final.
- Also shown when the turn had zero guessed cards (with a "No cards guessed" message, and the card on screen at 0 below it), so the flow is always the same.
- The clue-giver keeps the phone and reads out the guessed cards, so the opposing team can check them. They don't pass the phone around here: the card on screen at 0 is still secret (§4.1), so it also starts face down.

### 5.2 Consequences for the logic
- The end-of-round check ("deck empty?") happens **after** Confirm, not when the last card is swiped. Unticking a card in the review can reopen a round that looked finished; the other team then plays it on.
- Unticked cards are put back into the deck and the deck is **reshuffled**, so they don't come back in a predictable order.
- Every action in a turn is stored in a turn log (`[{cardId, action: 'guessed' | 'skipped', at, team, playerNumber}]`). The review reads it; future statistics use it. Undo removes the last entry, as if that action had never happened. The log keeps only what was swiped; the card on screen at 0, when ticked, is added to the turn's solved cards on Confirm.
- Once the turn is over, the review is the only place where its result can change.

---

## 6. End of a round

### 6.1 Normal end
When the deck is empty after Confirm → **Round end** screen: points of each team in this round, total so far, and the rule of the next round. Then → Ready screen for the next turn.

### 6.2 Time left when the deck runs out
If the deck becomes empty **before** time runs out (e.g. with 12 s left), the turn ends and the **remaining time is lost**. There is no carry-over.
- The next round starts like any next turn: the **other team** plays, with its next player and a full 30 s.
- Example, Team A with 3 players: … A·P2 empties the deck of round 1 → **round 2 starts with Team B** → then A·P3 → …

---

## 7. End of the game
After round 3's last Confirm → **Game end** screen:
- Winner, or "Draw!" if the totals are equal (no tie-break).
- Table: points per team per round + total.
- Buttons: **Play again** (starts a new game immediately with the same teams and settings, a new random draw and a new random starting team) and **Home**.
- The saved game is deleted.

**Ending early:** "End game" in the menu asks for confirmation, deletes the saved game and returns to Home (no results shown). "Home" in the menu (or the Back button) leaves the game **saved**, so it can be continued from Home.

---

## 8. Practice mode (try the controls)

A free sandbox where every player can learn to swipe before playing. The phone is passed around and each person tries as long as they like.

- **Where:** before a game only: the Tutorial opened from Home ("Try the controls" button) and Setup. Not from the ☰ menu or the Tutorial during a game: the players are already playing, and a newcomer learns on their first turn.
- **What:** it looks like a real game: the real Play screen with the real card stack, swipe, buttons, Undo (same time limit), sounds (the Guessed chime rises with the streak, as in a game) and vibration, plus:
  - a short animated hint on the first card of every practice (a hand dragging the card right → "Guessed", left → "Skip"); the phone is passed around, so each new player sees it,
  - live counters "✓ 4 · ← 2" where the game shows the timer,
  - **one way out: Stop practice**. No Reset, no menu.
- **No limits:** no timer, no score, no rounds. Cards loop forever.
- **Cards:** from the non-adult packs of the card language (the UI language, else English) that are switched on in Settings. When a game exists (in progress, or saved and not yet continued), its cards are **excluded**, so practising never reveals upcoming cards.
- **No effect on the game:** practice never writes the game or the saved game; it only reads which cards to leave out. Stop practice returns to exactly the screen it was opened from (the Tutorial, if it was opened from there).
- **First launch:** the first time the app is opened, Home suggests "New here? Start with the Tutorial". The note goes away for good at the first tap on a Home button.

---

## 9. Screens and flow

```mermaid
flowchart TD
    Home -->|Continue game, only if a saved game exists| Ready
    Home -->|New game| Setup
    Home --> Tutorial["Tutorial (overlay)"]
    Home --> Settings["Settings (overlay)"]
    Tutorial --> Practice["Practice (overlay)"]
    Setup --> Practice
    Setup --> Ready
    Ready --> Play
    Play <-->|automatic, on background/reload only| Paused
    Play --> Review
    Review --> Check{deck empty?}
    Check -->|no| Ready
    Check -->|yes, rounds 1-2| RoundEnd[Round end]
    RoundEnd --> Ready
    Check -->|yes, after round 3| GameEnd[Game end]
    GameEnd -->|Play again| Ready
    GameEnd -->|Home| Home
```

**Exit:** the web app has **no Exit button**. A browser tab or installed PWA can't close itself, and the player simply closes the tab or app (the saved game stays). An Exit button only makes sense in a future native build (TECHNICAL §11).

| Screen | Phase | Content |
|---|---|---|
| Home | (app screen) | Logo, a short tagline saying what the game is and for how many players (from the minimum to the recommended maximum, §3), **Continue game** (main button, only if a saved game exists), **New game**, **Tutorial**, **Settings**. If a saved game was deleted because the app was updated, a one-time note says so (TECHNICAL §7.1). Many taps on the name turn secret mode on (§3.2) |
| Tutorial | (overlay) | The short rules, in five sections of a few short sentences each: **the goal** (guess more cards than the other team; how many players), **the clue-giver** (only they see the card, only their team guesses, who plays next), **the three rounds** (rounds 1 and 2: no word of the card, no part of one, no translation, no gestures; broke a rule → skip the card), **guessed or skip** (swipe directions, Undo right after a wrong swipe), **when the timer hits 0** (keep unguessed words secret, tick the last card if it was guessed before 0, how the review works). At the bottom **Back** returns to the screen it was opened from (from Home: the main menu); opened from Home, a **Try the controls** button also opens Practice (§8) |
| Practice | (overlay) | §8. Looks like the Play screen, full screen |
| Settings | (overlay) | **UI language** (a list of the supported languages: English and Italian for now; on the first start it follows the phone's language). **Sound on/off**. **Card packs**: a switch per pack of the card language; only switched-on packs are offered in Setup and Practice. At least one pack stays on. A pack added later starts switched on. **18+ packs**: their own group, a switch per adult pack of the card language (with the "18+" marker); all of them may be off. Only switched-on ones appear in Setup's 18+ group, which still asks for the confirmation every time (§3.1) |
| Setup | (app screen) | Everything the players choose for a new game (§3): card packs, number of cards, players per team, team names. Plus Try the controls and Start |
| Ready | `turnReady` | Team, player number, round rule, cards left, scores, "18+" marker if relevant, Start |
| Play | `turnPlay` | 3-2-1 countdown, then swipeable card stack, timer, round rule, Undo for a moment after each action, Skip / Guessed buttons |
| Paused | `turnPaused` | Card hidden, remaining time, Continue (TECHNICAL §7.2) |
| Review | `turnSummary` | §5.1 |
| Round end | `roundEnd` | §6.1 |
| Game end | `gameEnd` | §7 |

**Menu (☰)**, available on every in-game screen **except Play and Game end**: Tutorial, Sound on/off, Home (game stays saved), End game (with confirmation). It's hidden during Play so nobody opens it by mistake, and on Game end, which has its own Home button and no game left to end.

---

## 10. Scoring

- 1 point per card solved and confirmed in the review.
- Score is stored **per team per round**, computed from the confirmed turn logs.
- No penalties for skips or mistakes; mistakes are fixed by un-solving the card (§5).

---

## 11. Decisions log

| # | Topic | Decision |
|---|---|---|
| 1 | Teams | Always 2; 2–8 players each (4–16 total, 12 recommended); uneven allowed |
| 2 | Player names | Not in v1; anonymous player numbers with rotation. Names + statistics later |
| 3 | Rounds | Free description → one word → mime; same deck, reshuffled each round |
| 4 | Turn length | 30 s in all rounds |
| 5 | Cards per game | 20 to 50 in steps of 5 (a slider limited by the chosen packs), default 40, only from packs, fully random |
| 6 | Controls | Swipe right = Guessed, swipe left = Skip, equivalent buttons, a sound for every action |
| 7 | Skips | Unlimited, skipped cards loop back; no effect when one card is left |
| 8 | Mistakes | Undo for a moment after each Guessed or Skip, only the last action, once (it replaces "no Undo", after play tests: a wrong swipe was common). After the turn, the review is the only correction; an unticked card can't be replayed in the same turn. The review also offers the card on screen at 0, unticked, to tick if it was guessed in time (after play tests: the swipe often came too late). Points count on Confirm |
| 9 | Pause | No manual pause; only the automatic pause on background/reload |
| 10 | Leftover time | Lost when the deck runs out; no carry-over. The next round starts with the other team, as after any turn |
| 11 | Tie | Declared a draw |
| 12 | Practice mode | Unlimited sandbox with the real controls (Undo included); never touches the saved game; never shows the current game's cards |
| 13 | Adult packs | Marked in the pack file, hidden and never pre-selected, confirmation every new setup; kept on Play again (§3.1) |
| 14 | Ending | "End game" deletes the game; "Home"/Back keeps it saved for Continue |
| 15 | Packs in Settings | Settings switches packs on/off; Setup offers only the switched-on ones and still picks per game. 18+ packs have their own switches (all may be off); Setup still asks for the age every time and never pre-selects them |
| 16 | Secret packs | Marked in the pack file, hidden everywhere until secret mode is turned on by tapping the name on Home many times; one unlock for all languages, saved on the phone, never listed (§3.2) |
