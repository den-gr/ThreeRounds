// Tests for the streak pitch of composables/useGameFeedback.ts: the Guessed chime rises with each
// guess in a row, up to a limit (STYLE §7).
import { describe, expect, it } from 'vitest'
import { streakPitch } from '@/composables/useGameFeedback'
import {
  SEMITONES_PER_OCTAVE,
  STREAK_MAX_STEPS,
  STREAK_SEMITONES_PER_STEP,
} from '@/config/sounds.config'

const step = 2 ** (STREAK_SEMITONES_PER_STEP / SEMITONES_PER_OCTAVE)

describe('streakPitch', () => {
  it('plays the first guess as written', () => {
    expect(streakPitch(1)).toBe(1)
    expect(streakPitch(0)).toBe(1)
  })

  it('goes one step higher for each guess in a row', () => {
    expect(streakPitch(2)).toBeCloseTo(step)
    expect(streakPitch(3)).toBeCloseTo(step * step)
  })

  it('stops rising after the last step', () => {
    const highest = streakPitch(STREAK_MAX_STEPS + 1)
    expect(streakPitch(STREAK_MAX_STEPS + 10)).toBe(highest)
    expect(highest).toBeGreaterThan(streakPitch(STREAK_MAX_STEPS))
  })
})
