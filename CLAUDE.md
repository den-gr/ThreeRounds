# Three Rounds — instructions for Claude Code

Three Rounds is a pass-and-play party game (two teams, one phone, guess cards in three rounds: describe, one word, mime). Static Vue 3 + TypeScript + Vite PWA, hosted on GitHub Pages, no backend.

The specs below are the source of truth. Read the relevant section before changing code.
Visual references (style guide, playable prototype) are in `docs/design/`; when they disagree with STYLE.md, STYLE.md wins.

@docs/TECHNICAL.md
@docs/GAMEPLAY.md
@docs/STYLE.md
@docs/ARCHITECTURE.md

## About the developer
- The developer is new to Vue and Vite and wants to **understand and monitor the architecture**.
- Prefer simple, readable code over clever code. Explain a Vue concept in one or two sentences the first time you use it.
- At the end of every change, give a short **"What changed"** list: each file created/changed/deleted → one line on what it does and why.

## How to work
1. Follow the milestones in TECHNICAL §14, one at a time. Don't start the next one until the current one runs and its checks pass.
2. Specs and requests:
   - **Spec errors**, contradictions between docs, or requirements that can't work as written: fix them yourself in the same change and **always list every such decision** in the reply (what was wrong → what you changed).
   - A request that conflicts with the specs, or a real choice (new behaviour, scope, look): **say so and ask** before coding.
   - When a decision changes, update the spec in the same change.
3. Plan before large changes: list the files you'll touch and wait for a go-ahead if more than ~5 files change.
4. After every change: `npm run lint`, `npm run test`, `npm run build` must all pass.
5. Update `docs/ARCHITECTURE.md` in the same change whenever a file is added, renamed, moved, deleted or changes responsibility.
6. Suggest a Conventional Commit message (`feat:`, `fix:`, `docs:`, `content:`, `chore:`…) and the matching app version bump in `package.json` (TECHNICAL §10, App version). Don't commit or push unless asked.

## Hard rules
- `src/core/` is pure TypeScript: no Vue, Pinia, browser APIs, `Date.now()` or `Math.random()` inside (time `now` and random source `rng` are passed in).
- State changes only through Pinia store actions; components only display data and emit intents.
- Browser APIs only through `src/services/`.
- No magic values: numbers and limits in `src/config/`, user-visible text in `src/i18n/` via `t()`, card texts in `src/packs/`, colors/sizes/durations as CSS variables from `src/styles/tokens.css`.
- TypeScript strict, no `any`. `<script setup lang="ts">`, typed `defineProps` / `defineEmits`, `<style scoped>`.
- Every file starts with a 1–3 line header comment on its purpose.
- New `core/` functions get unit tests in `tests/core/`.
- No new dependency without asking first and giving a reason.
- Never use vue-router, Tailwind, vue-i18n, gesture or animation libraries (TECHNICAL §2).
- Never use the name "Time's Up" or copy its card lists. Card packs must be original.
- Adult packs: never pre-selected, never saved as "last used", never in Practice (GAMEPLAY §3.1).
- Diagrams and schemas in docs (flows, architecture, state machines, folder relations) are always written as Mermaid (```mermaid blocks), never as plain-text/ASCII art. Folder trees and file listings may stay as plain code blocks.

## Commands
| Command | Use |
|---|---|
| `npm run dev` | Dev server; `npm run dev -- --host` to open it on a phone on the same Wi-Fi |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the build (PWA/offline only works here, not in dev) |
| `npm run test` | Vitest: core logic, packs, locales |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format` | Prettier |
