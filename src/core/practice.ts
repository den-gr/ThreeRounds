// Practice mode (GAMEPLAY §8): a sandbox deck that loops forever. Guessed and skipped cards both go
// to the back; only the counters change. The last action can be undone for a moment, as in a game.
// Never part of a game and never saved.
import { UNDO_WINDOW_MS } from '../config/game.config.ts'
import { moveBackToTop, moveTopToBack, normalizeText } from './deck.ts'
import { shuffle } from './random.ts'
import type { Card, Rng, TurnAction } from './types.ts'

/** The last action, kept so that Undo can take it back. */
export interface PracticeLastAction {
  action: TurnAction
  at: number
  /** The streak before this action, to restore it on Undo. */
  streakBefore: number
}

export interface PracticeState {
  /** The card on top is shown. */
  deck: Card[]
  guessed: number
  skipped: number
  /** Guesses in a row since the last skip: the chime rises with it, as in a game. */
  streak: number
  /** Null at the start and after an Undo: only the last action can be undone, once. */
  last: PracticeLastAction | null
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
  return { deck: shuffle(cards, rng), guessed: 0, skipped: 0, streak: 0, last: null }
}

/** Skip does nothing on the last card, as in a game (GAMEPLAY §4.3). */
export function canPracticeSkip(state: PracticeState): boolean {
  return state.deck.length > 1
}

/** A card guessed or skipped at `now`: it goes to the back of the deck and the counters change. */
export function practiceAction(
  state: PracticeState,
  action: TurnAction,
  now: number,
): PracticeState {
  if (state.deck.length === 0) return state
  if (action === 'skipped' && !canPracticeSkip(state)) return state
  const guessed = action === 'guessed'
  return {
    deck: moveTopToBack(state.deck),
    guessed: state.guessed + (guessed ? 1 : 0),
    skipped: state.skipped + (guessed ? 0 : 1),
    streak: guessed ? state.streak + 1 : 0,
    last: { action, at: now, streakBefore: state.streak },
  }
}

/** The action that Undo would take back right now, if any (same time limit as in a game). */
export function practiceUndoable(state: PracticeState, now: number): PracticeLastAction | null {
  const last = state.last
  return last && now - last.at < UNDO_WINDOW_MS ? last : null
}

/** Undo: the last card comes back on top and the counters and the streak are as before it. */
export function practiceUndo(state: PracticeState, now: number): PracticeState {
  const last = practiceUndoable(state, now)
  if (!last) return state
  const guessed = last.action === 'guessed'
  return {
    deck: moveBackToTop(state.deck),
    guessed: state.guessed - (guessed ? 1 : 0),
    skipped: state.skipped - (guessed ? 0 : 1),
    streak: last.streakBefore,
    last: null,
  }
}
