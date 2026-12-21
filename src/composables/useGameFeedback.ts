// Plays the sound and vibration of each game event (STYLE §7) by comparing the game before and
// after every store action: a card guessed or skipped, an Undo, time up, a review tick, round and
// game end.
// Kept out of the store, so the store stays about state only. The clock sounds (3-2-1, last
// seconds) are on the Play screen, which owns the clock.
import { watch } from 'vue'
import {
  SEMITONES_PER_OCTAVE,
  STREAK_MAX_STEPS,
  STREAK_SEMITONES_PER_STEP,
} from '@/config/sounds.config'
import { guessStreak } from '@/core/streak'
import type { GameState } from '@/core/types'
import { playSound, vibrate } from '@/services/feedback.service'
import { useGameStore } from '@/stores/game.store'

/** The Guessed chime goes up a step for each guess in a row (1 = the first guess, as written). */
export function streakPitch(streak: number): number {
  const steps = Math.min(Math.max(streak - 1, 0), STREAK_MAX_STEPS)
  return 2 ** ((steps * STREAK_SEMITONES_PER_STEP) / SEMITONES_PER_OCTAVE)
}

function playChange(game: GameState, before: GameState): void {
  const turn = game.turn
  const beforeTurn = before.turn
  // A card was guessed or skipped (also the last card, which ends the turn).
  if (turn && beforeTurn && turn.log.length > beforeTurn.log.length) {
    if (turn.log[turn.log.length - 1]?.action === 'guessed') {
      playSound('guessed', streakPitch(guessStreak(turn.log)))
      vibrate('guessed')
    } else {
      playSound('skip')
      vibrate('skip')
    }
    return
  }
  // Undo took the last action back.
  if (turn && beforeTurn && turn.log.length < beforeTurn.log.length) {
    playSound('undo')
    return
  }
  if (before.phase === 'turnPlay' && game.phase === 'turnSummary') {
    playSound('timeUp')
    vibrate('timeUp')
    return
  }
  // A tick in the review: a guessed card, or the card on screen at 0.
  const inReview = before.phase === 'turnSummary' && game.phase === 'turnSummary'
  const ticked =
    turn?.untickedCardIds !== beforeTurn?.untickedCardIds ||
    turn?.timeUpCard?.counted !== beforeTurn?.timeUpCard?.counted
  if (inReview && ticked) {
    playSound('pop')
    return
  }
  if (game.phase !== before.phase && game.phase === 'roundEnd') playSound('roundEnd')
  if (game.phase !== before.phase && game.phase === 'gameEnd') playSound('gameEnd')
}

/** Call once, in App.vue. */
export function useGameFeedback(): void {
  const store = useGameStore()
  watch(
    () => store.game,
    (game, before) => {
      if (game && before) playChange(game, before)
    },
    { flush: 'sync' }, // every single action, even two in the same moment
  )
}
