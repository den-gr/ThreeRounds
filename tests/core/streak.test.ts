// Tests for core/streak.ts: the guess streak counts the Guessed cards since the last Skip.
import { describe, expect, it } from 'vitest'
import { guessStreak } from '@/core/streak'
import type { TurnAction, TurnLogEntry } from '@/core/types'

const log = (...actions: TurnAction[]): TurnLogEntry[] =>
  actions.map((action, i) => ({ cardId: `c${i}`, action, at: i, team: 0, playerNumber: 1 }))

describe('guessStreak', () => {
  it('is 0 at the start of a turn', () => {
    expect(guessStreak([])).toBe(0)
  })

  it('counts guesses in a row', () => {
    expect(guessStreak(log('guessed'))).toBe(1)
    expect(guessStreak(log('guessed', 'guessed', 'guessed'))).toBe(3)
  })

  it('starts again after a skip', () => {
    expect(guessStreak(log('guessed', 'guessed', 'skipped'))).toBe(0)
    expect(guessStreak(log('guessed', 'guessed', 'skipped', 'guessed'))).toBe(1)
  })
})
