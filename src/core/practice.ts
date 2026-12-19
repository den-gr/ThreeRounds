// Practice mode (GAMEPLAY §8): a sandbox deck that loops forever. Guessed and skipped cards both go
// to the back; only the counters change. Never part of a game and never saved.
import { moveTopToBack, normalizeText } from './deck.ts'
import { shuffle } from './random.ts'
import type { Card, Rng, TurnAction } from './types.ts'

export interface PracticeState {
  /** The card on top is shown. */
  deck: Card[]
  guessed: number
  skipped: number
  /** Guesses in a row since the last skip: the chime rises with it, as in a game. */
  streak: number
}

/**
 * The practice cards: the pool without the cards of the game in progress, so practising never
 * shows an upcoming card. Compared by text, because the game may have taken the same text from
 * another pack.
 */
export function practicePool(pool: readonly Card[], gameCards: readonly Card[]): Card[] {
  const inGame = new Set(gameCards.map((card) => normalizeText(card.text)))
  return pool.filter((card) => !inGame.has(normalizeText(card.text)))
}

/** A new practice: the cards shuffled, the counters at 0. */
export function startPractice(cards: readonly Card[], rng: Rng): PracticeState {
  return { deck: shuffle(cards, rng), guessed: 0, skipped: 0, streak: 0 }
}

/** Skip does nothing on the last card, as in a game (GAMEPLAY §4.3). */
export function canPracticeSkip(state: PracticeState): boolean {
  return state.deck.length > 1
}

/** A card guessed or skipped: it goes to the back of the deck and the counters change. */
export function practiceAction(state: PracticeState, action: TurnAction): PracticeState {
  if (state.deck.length === 0) return state
  if (action === 'skipped' && !canPracticeSkip(state)) return state
  const guessed = action === 'guessed'
  return {
    deck: moveTopToBack(state.deck),
    guessed: state.guessed + (guessed ? 1 : 0),
    skipped: state.skipped + (guessed ? 0 : 1),
    streak: guessed ? state.streak + 1 : 0,
  }
}
