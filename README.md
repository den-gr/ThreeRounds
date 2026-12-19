# Three Rounds

A free party guessing game for two teams and one phone. Pass the phone around and make your teammates guess the cards in three rounds: first describe freely, then use one word only, then mime. Same cards every round, so the jokes build up.

**Play it:** https://den-gr.github.io/ThreeRounds/

- Works in any phone browser, and can be installed as an app (works offline).
- No accounts, no ads, no tracking. Everything stays on your phone.
- Card packs are original and written for this game.

## Run it locally

You need [Node.js](https://nodejs.org) (the version in `.nvmrc`, or newer).

```bash
npm install          # once, to download the dependencies
npm run dev          # start the dev server at http://localhost:5173/ThreeRounds/
npm run dev -- --host  # same, reachable from a phone on the same Wi-Fi
```

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build the site into `dist/` |
| `npm run preview` | Serve the built site (the offline app only works here, not in dev) |
| `npm run test` | Run the tests |
| `npm run lint` / `npm run lint:fix` | Check the code / fix what can be fixed automatically |
| `npm run format` | Format the code with Prettier |

## Deploy

Every push to `main` is checked (lint, tests, build) and published to GitHub Pages by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

One-time setup: in the GitHub repo go to **Settings → Pages → Source** and choose **GitHub Actions**.

## Add cards or a language

See [`docs/CONTENT.md`](docs/CONTENT.md).

## For developers

The specs in [`docs/`](docs/) are the source of truth: gameplay, technical design, style, and a map of every file ([`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)).

## License

[GNU AGPL-3.0](LICENSE): code and card packs. You may use and change them; if you host a modified version, you must publish its source under the same licence.
