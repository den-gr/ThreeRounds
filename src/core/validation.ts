// Checks for data coming from outside the code: pack files (TECHNICAL §6.2) and saved games
// (TECHNICAL §7.1). Bad data is reported or rejected, never trusted.
// The build-time pack plugin loads this file in plain Node, so core/ and config/ use relative
// imports with the .ts extension (no "@" alias there).
import { CARD_TEXT_MAX_LENGTH } from '../config/game.config.ts'
import { normalizeText } from './deck.ts'
import type { CardPack, GamePhase, GameSetup, GameState, PackInfo, Team } from './types.ts'

type UnknownRecord = Record<string, unknown>

/** A plain object (not null, not a list) whose fields can be checked one by one. */
export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

// ─── Card packs ──────────────────────────────────────────────────────────────

export interface PackCheck {
  /** The pack, if it is valid. */
  pack: CardPack | null
  /** Every problem found, each naming the pack and the card. Empty when valid. */
  errors: string[]
}

/** Checks a parsed pack file against the rules of TECHNICAL §6.2. `source` names it in errors. */
export function validatePack(data: unknown, source: string): PackCheck {
  const errors: string[] = []
  const fail = (message: string) => errors.push(`${source}: ${message}`)
  if (!isRecord(data)) return { pack: null, errors: [`${source}: not a JSON object`] }

  const { id, language, name, description, version, adult, secret, cards } = data
  if (!isNonEmptyString(language)) fail('"language" must be a language code like "en"')
  if (!isNonEmptyString(id) || !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(id)) {
    fail('"id" must look like "<language>-<slug>", e.g. "en-movies"')
  } else if (isNonEmptyString(language) && !id.startsWith(`${language}-`)) {
    fail(`"id" must start with the language: "${language}-…"`)
  }
  if (!isNonEmptyString(name)) fail('"name" is missing')
  if (typeof description !== 'string') fail('"description" is missing')
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    fail('"version" must be a whole number from 1')
  }
  if (adult !== undefined && typeof adult !== 'boolean') fail('"adult" must be true or false')
  if (secret !== undefined && typeof secret !== 'boolean') fail('"secret" must be true or false')
  if (!Array.isArray(cards) || cards.length === 0) {
    fail('"cards" must be a non-empty list')
  } else {
    checkCards(cards, fail)
  }

  if (errors.length > 0) return { pack: null, errors }
  // All fields were checked above, so the object now has the CardPack shape.
  return { pack: data as unknown as CardPack, errors }
}

function checkCards(cards: unknown[], fail: (message: string) => void): void {
  const ids = new Set<string>()
  const texts = new Set<string>()
  cards.forEach((card, index) => {
    const label = `card #${index + 1}`
    if (!isRecord(card)) return fail(`${label} is not an object`)
    const { id, text } = card
    if (!isNonEmptyString(id)) fail(`${label} has no "id"`)
    else if (ids.has(id)) fail(`card id "${id}" is used twice`)
    else ids.add(id)

    if (typeof text !== 'string' || text.length === 0) return fail(`${label} has no "text"`)
    if (text.length > CARD_TEXT_MAX_LENGTH) {
      fail(`"${text}" is longer than ${CARD_TEXT_MAX_LENGTH} characters`)
    }
    if (text !== text.trim()) fail(`"${text}" starts or ends with a space`)
    const key = normalizeText(text)
    if (texts.has(key)) fail(`"${text}" is in the pack twice`)
    texts.add(key)
  })
}

/** The Setup view of a valid pack: everything except the cards. */
export function toPackInfo(pack: CardPack, path: string): PackInfo {
  return {
    id: pack.id,
    language: pack.language,
    name: pack.name,
    description: pack.description,
    version: pack.version,
    adult: pack.adult ?? false,
    secret: pack.secret ?? false,
    cardCount: pack.cards.length,
    path,
  }
}

// ─── Saved data ──────────────────────────────────────────────────────────────

const GAME_PHASES: readonly GamePhase[] = [
  'turnReady',
  'turnPlay',
  'turnPaused',
  'turnSummary',
  'roundEnd',
  'gameEnd',
]

function isTeam(value: unknown): value is Team {
  return isRecord(value) && typeof value.name === 'string' && typeof value.playerCount === 'number'
}

function isTeamPair(value: unknown): value is [Team, Team] {
  return Array.isArray(value) && value.length === 2 && value.every(isTeam)
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

/**
 * A light shape check of a saved game, to catch corrupted data. It's not a full proof: the app
 * version check (TECHNICAL §7.1) is what guarantees the shape matches this build.
 */
export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false
  const { rules, phase, round, deck, cards, teams, currentTeam, nextPlayer, history, turn } = value
  return (
    isRecord(rules) &&
    GAME_PHASES.some((p) => p === phase) &&
    typeof round === 'number' &&
    isStringList(deck) &&
    Array.isArray(cards) &&
    isTeamPair(teams) &&
    (currentTeam === 0 || currentTeam === 1) &&
    Array.isArray(nextPlayer) &&
    nextPlayer.length === 2 &&
    Array.isArray(history) &&
    (turn === null || isRecord(turn))
  )
}

export function isGameSetup(value: unknown): value is GameSetup {
  return (
    isRecord(value) &&
    isStringList(value.packIds) &&
    typeof value.cardCount === 'number' &&
    isTeamPair(value.teams)
  )
}
