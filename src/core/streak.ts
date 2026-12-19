// The guess streak of a turn: how many cards were guessed in a row, with no Skip in between.
// Only used for feedback (the Guessed chime rises with the streak, STYLE §7); it never scores.
import type { TurnLogEntry } from './types.ts'

/** Guessed cards at the end of the log since the last Skip (0 if the last action was a Skip). */
export function guessStreak(log: readonly TurnLogEntry[]): number {
  let streak = 0
  for (let i = log.length - 1; i >= 0 && log[i]?.action === 'guessed'; i--) streak++
  return streak
}
