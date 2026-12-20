// Shared test helpers: a repeatable random source, sample cards and rules, and shortcuts
// to reach a given moment of a game.
import { createGame, startTurn } from '@/core/engine'
import type { Card, CardPack, GameRules, GameState, Rng, Team, TeamIndex } from '@/core/types'

/** A seeded random source (mulberry32): the same seed always gives the same numbers. */
export function seededRng(seed = 42): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const RULES: GameRules = {
  turnDurationMs: 30_000,
  countdownMs: 3_000,
  roundCount: 3,
  undoWindowMs: 3_000,
}

/** Start time used by the tests, and the moments that follow from RULES. */
export const T0 = 1_000_000
export const PLAY_FROM = T0 + RULES.countdownMs
export const TIME_UP_AT = PLAY_FROM + RULES.turnDurationMs

export function makeCards(count: number): Card[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `test/${i + 1}`,
    text: `Card ${i + 1}`,
    packName: 'Test',
  }))
}

export function makePack(id: string, texts: string[], extra: Partial<CardPack> = {}): CardPack {
  return {
    id,
    language: 'en',
    name: id,
    description: '',
    version: 1,
    cards: texts.map((text, i) => ({ id: String(i + 1).padStart(3, '0'), text })),
    ...extra,
  }
}

interface GameOptions {
  cardCount?: number
  players?: [number, number]
  startingTeam?: TeamIndex
}

/**
 * A new game in turnReady with a known starting team and the deck in order test/1, test/2…
 * (createGame picks both at random; tests override them to know what to expect).
 */
export function newGame({ cardCount = 5, players = [2, 2], startingTeam = 0 }: GameOptions = {}) {
  const teams: [Team, Team] = [
    { name: 'Team A', playerCount: players[0] },
    { name: 'Team B', playerCount: players[1] },
  ]
  const cards = makeCards(cardCount)
  const state = createGame({ teams, cardCount, rules: RULES }, cards, seededRng())
  return {
    ...state,
    cards,
    deck: cards.map((card) => card.id),
    currentTeam: startingTeam,
    startingTeam,
  } satisfies GameState
}

/** A game whose turn started at T0 (the countdown ends at PLAY_FROM). */
export function playing(options: GameOptions = {}): GameState {
  return startTurn(newGame(options), T0)
}

/** Applies `action` n times at the given time. */
export function repeat(
  state: GameState,
  times: number,
  action: (s: GameState, now: number) => GameState,
  now: number,
): GameState {
  let result = state
  for (let i = 0; i < times; i++) result = action(result, now)
  return result
}
