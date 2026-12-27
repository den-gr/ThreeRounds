# Three Rounds — Adding Card Packs and Languages

> For anyone adding content. No coding needed for card packs.
> Technical details: `docs/TECHNICAL.md` §6.

---

## 1. Add a card pack

1. Create a file in `src/packs/<language>/`, named in kebab-case, e.g. `src/packs/en/famous-people.json`.
2. Use this template:

```json
{
  "id": "en-famous-people",
  "language": "en",
  "name": "Famous people",
  "description": "Real people everyone has heard of",
  "version": 1,
  "adult": false,
  "cards": [
    { "id": "001", "text": "Albert Einstein" },
    { "id": "002", "text": "Cleopatra" }
  ]
}
```

3. Run `npm run test`. If something is wrong, the test says which file and which card.
4. Commit with a message like `content: add en/famous-people pack`.

The app finds the new pack automatically. Nothing else to change. (If `npm run dev` is running, the page reloads with the new pack.)

### Rules
| Field | Rule |
|---|---|
| `id` | `<language>-<file name>` (e.g. `en-famous-people` for `en/famous-people.json`), unique across all packs |
| `language` | Same as the folder name (`en`, `it`…) |
| `name`, `description` | Written in the pack's language; name max ~24 characters |
| `version` | Start at 1; add 1 whenever cards change |
| `adult` | `true` only for +18 content. Adult packs are hidden by default and need an age confirmation |
| `secret` | Optional. `true` hides the pack until the players turn secret mode on (GAMEPLAY.md §3.2). Hidden, not private: this repo is public |
| `cards[].id` | Unique inside the pack: `"001"`, `"002"`… Never reuse an id for a different card |
| `cards[].text` | 1–40 characters, no spaces at the start or end, no duplicates in the pack |
| Size | At least **60 cards** per pack |

### Writing good cards
- **Original lists only.** Never copy cards from the commercial game or other published games.
- **Well known** to most players in the pack's language: famous people, characters, films, places, objects, animals, brands.
- **Mimeable:** round 3 is mime, so every card should be actable somehow.
- **Unambiguous:** one clear answer ("Paris", not "A capital city").
- **Mix of difficulty:** about half easy, a third medium, the rest hard.
- **Short:** most cards 1–3 words.
- **Clear to non-native speakers:** prefer words known in many languages ("Speed dating", "Ghosting") over local idioms ("Walk of shame", "Birthday suit").
- **Fun, not plain:** a situation, a character or a funny object beats an everyday word ("Lipstick on the collar" rather than "Jealousy").
- **18+ packs:** cheeky and a little kinky is fine ("BDSM", "Threesome", "Safe word"); nothing explicit or hard.

---

## 2. Add a card language

1. Create the folder `src/packs/<language-code>/` (e.g. `it` for Italian).
2. Add at least one pack (better two, so players can choose).
3. Check that the font covers the language's letters (STYLE.md §3). Italian, Spanish, French and German are fine; Greek or Cyrillic need a fallback font.

For now the cards always follow the UI language (TECHNICAL §6): Setup shows the packs of the UI language the players chose, or the English packs if that language has none. So a new card language appears in Setup only when the same UI language exists too (§3), and its first pack replaces all the English ones for its players (Italian has a version of every English pack).

A translated pack keeps the file name and the card ids of the English pack it comes from (`it/movies.json` ↔ `en/movies.json`, card `001` is the same film), with the title the film or name has in that language.

**Localize, don't only translate:** a card that means little to the language's players can be replaced by one from their culture (in `it/famous-people.json`, Jannik Sinner takes the place of Rafael Nadal). Replace at most a third of the pack. A replacement is a different card, so it gets a new id, from `201` up, and the id of the English card it replaces is left out. Replacements are listed at the end of the file.

---

## 3. Add a UI language

1. Copy `src/i18n/locales/en.ts` to `src/i18n/locales/<code>.ts` and translate every value (never the keys).
2. Add the code to `src/config/locales.config.ts` and the dictionary to `dictionaries` in `src/i18n/index.ts`.
3. Run `npm run test` and `npm run build`. A missing text is reported as an error.
4. Check the screens on a phone: some languages are longer than English and may need shorter wording.
