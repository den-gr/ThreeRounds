// The game's sounds and vibrations (STYLE §7). Sounds are generated in code: each one is a few
// soft notes (frequency in Hz, start and length in seconds). Played by feedback.service.

export type Wave = 'sine' | 'triangle'

export interface Note {
  frequency: number
  /** When set, the pitch glides to this frequency during the note (a "whoop"). */
  toFrequency?: number
  start: number
  length: number
}

export interface SoundRecipe {
  wave: Wave
  /** Loudness from 0 to 1. Kept low: soft and warm, never harsh. */
  volume: number
  notes: Note[]
}

export const SOUNDS = {
  /** Bright two-note chime going up. */
  guessed: {
    wave: 'triangle',
    volume: 0.22,
    notes: [
      { frequency: 660, start: 0, length: 0.16 },
      { frequency: 990, start: 0.09, length: 0.18 },
    ],
  },
  /** Soft short "whoop" going down. */
  skip: {
    wave: 'sine',
    volume: 0.2,
    notes: [{ frequency: 440, toFrequency: 260, start: 0, length: 0.16 }],
  },
  /** The 3 and the 2 of the countdown… */
  countdown: {
    wave: 'sine',
    volume: 0.2,
    notes: [{ frequency: 520, start: 0, length: 0.12 }],
  },
  /** …and the 1, higher. */
  countdownLast: {
    wave: 'sine',
    volume: 0.22,
    notes: [{ frequency: 880, start: 0, length: 0.16 }],
  },
  /** Each of the last seconds. */
  tick: {
    wave: 'sine',
    volume: 0.12,
    notes: [{ frequency: 1200, start: 0, length: 0.05 }],
  },
  /** Low double tone: clear, not a harsh buzzer. */
  timeUp: {
    wave: 'sine',
    volume: 0.25,
    notes: [
      { frequency: 330, start: 0, length: 0.25 },
      { frequency: 262, start: 0.22, length: 0.35 },
    ],
  },
  /** Undo: two soft notes stepping down, like rewinding. */
  undo: {
    wave: 'sine',
    volume: 0.18,
    notes: [
      { frequency: 784, start: 0, length: 0.08 },
      { frequency: 587, start: 0.07, length: 0.12 },
    ],
  },
  /** Unticking (or ticking again) a card in the review. */
  pop: {
    wave: 'sine',
    volume: 0.18,
    notes: [{ frequency: 520, toFrequency: 860, start: 0, length: 0.06 }],
  },
  /** Secret mode on: a quick run upwards. */
  unlock: {
    wave: 'triangle',
    volume: 0.2,
    notes: [
      { frequency: 587, start: 0, length: 0.1 },
      { frequency: 784, start: 0.07, length: 0.1 },
      { frequency: 988, start: 0.14, length: 0.1 },
      { frequency: 1319, start: 0.21, length: 0.35 },
    ],
  },
  /** Short three-note phrase. */
  roundEnd: {
    wave: 'triangle',
    volume: 0.2,
    notes: [
      { frequency: 523, start: 0, length: 0.16 },
      { frequency: 659, start: 0.13, length: 0.16 },
      { frequency: 784, start: 0.26, length: 0.3 },
    ],
  },
  /** Short melody. */
  gameEnd: {
    wave: 'triangle',
    volume: 0.22,
    notes: [
      { frequency: 523, start: 0, length: 0.16 },
      { frequency: 659, start: 0.14, length: 0.16 },
      { frequency: 784, start: 0.28, length: 0.16 },
      { frequency: 1047, start: 0.42, length: 0.5 },
    ],
  },
} as const satisfies Record<string, SoundRecipe>

export type SoundName = keyof typeof SOUNDS

/** Sound fade in, in seconds: short, so notes start softly instead of clicking. */
export const NOTE_ATTACK_S = 0.01

/** A sound asked for while the audio was asleep still plays if the audio wakes within this time. */
export const SOUND_MAX_DELAY_MS = 250

/**
 * The streak: each Guessed in a row (no Skip in between) plays the chime this many semitones
 * higher than the one before, up to STREAK_MAX_STEPS steps.
 */
export const STREAK_SEMITONES_PER_STEP = 2
export const STREAK_MAX_STEPS = 7
export const SEMITONES_PER_OCTAVE = 12

/** Vibration lengths in ms (Android; iPhones have no vibration for websites). */
export const VIBRATIONS = {
  guessed: 30,
  skip: 15,
  timeUp: 300,
  unlock: 60,
} as const

export type VibrationName = keyof typeof VIBRATIONS
