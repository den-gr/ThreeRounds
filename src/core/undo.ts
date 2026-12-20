// Undo (GAMEPLAY §4.3): for a moment after a Guessed or Skip, that one action can be taken back.
// The card returns to the top of the deck and the action leaves the turn log. Only the last action,
// only once, and only while cards can be played (never after 0 or once the turn is over).
import { moveBackToTop } from './deck.ts'
import { playableTurn } from './engine.ts'
import type { GameState, TurnLogEntry } from './types.ts'

/** The action that Undo would take back right now, if any. */
export function undoableAction(state: GameState, now: number): TurnLogEntry | undefined {
  const turn = playableTurn(state, now)
  if (!turn?.undoable) return undefined
  const last = turn.log[turn.log.length - 1]
  if (!last || now - last.at >= state.rules.undoWindowMs) return undefined
  return last
}

/**
 * Undo pressed: the last Guessed or Skip is taken back. A guessed card is no longer solved (the
 * point goes), a skipped card comes back from the back of the deck; either way it is on top again.
 * The timer keeps running. Returns the same state when there is nothing to undo.
 */
export function undoLastAction(state: GameState, now: number): GameState {
  const last = undoableAction(state, now)
  const turn = state.turn
  if (!last || !turn) return state

  let deck: string[]
  if (last.action === 'guessed') {
    deck = [last.cardId, ...state.deck]
  } else {
    // The skipped card went to the back; nothing has moved since, as it was the last action.
    if (state.deck[state.deck.length - 1] !== last.cardId) return state
    deck = moveBackToTop(state.deck)
  }
  return { ...state, deck, turn: { ...turn, log: turn.log.slice(0, -1), undoable: false } }
}
