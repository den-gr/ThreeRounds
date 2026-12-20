// Tests for core/undo.ts (GAMEPLAY §4.3): the last Guessed or Skip can be taken back for a moment,
// only once, and only while cards can be played.
import { describe, expect, it } from 'vitest'
import { guess, pauseTurn, skip, startTurn, timeUp } from '@/core/engine'
import { turnPoints } from '@/core/scoring'
import type { GameState } from '@/core/types'
import { undoableAction, undoLastAction } from '@/core/undo'
import { newGame, playing, PLAY_FROM, RULES, T0, TIME_UP_AT } from './helpers'

const AT = PLAY_FROM + 1_000 // a moment in the turn when the action is made
const SOON = AT + RULES.undoWindowMs - 1 // still in time to undo
const LATE = AT + RULES.undoWindowMs // too late

const points = (state: GameState) => (state.turn ? turnPoints(state.turn) : -1)

describe('undo a Guessed', () => {
  it('puts the card back on top and takes the point away', () => {
    const start = playing()
    const guessed = guess(start, AT)
    expect(points(guessed)).toBe(1)

    const undone = undoLastAction(guessed, SOON)
    expect(undone.deck).toEqual(start.deck)
    expect(undone.turn?.log).toEqual([])
    expect(points(undone)).toBe(0)
    expect(undone.phase).toBe('turnPlay')
  })

  it('keeps the earlier actions of the turn', () => {
    const twoGuesses = guess(guess(playing(), PLAY_FROM), AT)
    const undone = undoLastAction(twoGuesses, SOON)
    expect(undone.turn?.log.map((entry) => entry.cardId)).toEqual(['test/1'])
    expect(undone.deck[0]).toBe('test/2')
  })
})

describe('undo a Skip', () => {
  it('brings the card back from the back of the deck to the top', () => {
    const start = playing()
    const undone = undoLastAction(skip(start, AT), SOON)
    expect(undone.deck).toEqual(start.deck)
    expect(undone.turn?.log).toEqual([])
  })
})

describe('only the last action, only once', () => {
  it('refuses a second Undo, even when the action before is recent too', () => {
    const twoActions = skip(guess(playing(), AT), AT)
    const undone = undoLastAction(twoActions, SOON)
    expect(undoableAction(undone, SOON)).toBeUndefined()
    expect(undoLastAction(undone, SOON)).toBe(undone)
    expect(points(undone)).toBe(1) // the guess before stays
  })

  it('allows it again after the next action', () => {
    const undone = undoLastAction(guess(playing(), AT), SOON)
    expect(undoableAction(skip(undone, SOON), SOON)?.action).toBe('skipped')
  })

  it('names the action it would take back', () => {
    expect(undoableAction(guess(playing(), AT), AT)?.action).toBe('guessed')
    expect(undoableAction(skip(playing(), AT), AT)?.action).toBe('skipped')
  })
})

describe('only while it is allowed', () => {
  it('is too late once the Undo time has passed', () => {
    const guessed = guess(playing(), AT)
    expect(undoableAction(guessed, LATE)).toBeUndefined()
    expect(undoLastAction(guessed, LATE)).toBe(guessed)
  })

  it('has nothing to undo at the start of a turn', () => {
    expect(undoableAction(playing(), PLAY_FROM)).toBeUndefined()
    expect(undoableAction(startTurn(newGame(), T0), T0)).toBeUndefined() // during the 3-2-1
  })

  it('is refused after 0, even within the Undo time', () => {
    const lastMoment = guess(playing(), TIME_UP_AT - 1)
    expect(undoLastAction(lastMoment, TIME_UP_AT)).toBe(lastMoment)
    const review = timeUp(lastMoment, TIME_UP_AT)
    expect(undoLastAction(review, TIME_UP_AT)).toBe(review)
  })

  it('is refused when the last card ended the turn (the review fixes it)', () => {
    const lastCard = guess(playing({ cardCount: 1 }), AT)
    expect(lastCard.phase).toBe('turnSummary')
    expect(undoLastAction(lastCard, SOON)).toBe(lastCard)
  })

  it('is refused while the turn is paused', () => {
    const paused = pauseTurn(guess(playing(), AT), AT)
    expect(paused.phase).toBe('turnPaused')
    expect(undoLastAction(paused, SOON)).toBe(paused)
  })
})
