// Tests for core/practice.ts: the practice deck loops forever, counts actions, never shows a card
// of the game in progress, and lets the last action be undone for a moment (GAMEPLAY §8).
import { describe, expect, it } from 'vitest'
import { UNDO_WINDOW_MS } from '@/config/game.config'
import {
  canPracticeSkip,
  practiceAction,
  practicePool,
  practiceUndo,
  practiceUndoable,
  startPractice,
  type PracticeState,
} from '@/core/practice'
import { makeCards, seededRng, T0 } from './helpers'

const cards = makeCards(4)
const start: PracticeState = { deck: cards, guessed: 0, skipped: 0, streak: 0, last: null }

describe('practicePool', () => {
  it('leaves out the cards of the game in progress, compared by text', () => {
    const fromOtherPack = { id: 'other/9', text: 'card  2', packName: 'Other' }
    const pool = practicePool(cards, [fromOtherPack])
    expect(pool.map((card) => card.text)).toEqual(['Card 1', 'Card 3', 'Card 4'])
  })

  it('keeps every card when there is no game', () => {
    expect(practicePool(cards, [])).toEqual(cards)
  })
})

describe('startPractice', () => {
  it('shuffles all the cards and starts the counters at 0', () => {
    const state = startPractice(cards, seededRng())
    expect([...state.deck].sort((a, b) => a.id.localeCompare(b.id))).toEqual(cards)
    expect(state).toMatchObject({ guessed: 0, skipped: 0, streak: 0, last: null })
  })
})

describe('practiceAction', () => {
  it('sends a guessed card to the back and counts it', () => {
    const state = practiceAction(start, 'guessed', T0)
    expect(state.deck.map((card) => card.id)).toEqual(['test/2', 'test/3', 'test/4', 'test/1'])
    expect(state).toMatchObject({ guessed: 1, skipped: 0, streak: 1 })
  })

  it('sends a skipped card to the back, counts it and ends the streak', () => {
    const twoGuesses = practiceAction(practiceAction(start, 'guessed', T0), 'guessed', T0)
    const state = practiceAction(twoGuesses, 'skipped', T0)
    expect(state.deck[state.deck.length - 1]?.id).toBe('test/3')
    expect(state).toMatchObject({ guessed: 2, skipped: 1, streak: 0 })
  })

  it('loops forever: the cards come back in turn', () => {
    let state = start
    for (let i = 0; i < cards.length; i++) state = practiceAction(state, 'guessed', T0)
    expect(state.deck).toEqual(cards)
    expect(state.guessed).toBe(cards.length)
  })

  it('refuses Skip on the last card, as in a game', () => {
    const one: PracticeState = { ...start, deck: makeCards(1) }
    expect(canPracticeSkip(one)).toBe(false)
    expect(practiceAction(one, 'skipped', T0)).toBe(one)
    expect(canPracticeSkip(start)).toBe(true)
  })

  it('does nothing without cards', () => {
    const empty: PracticeState = { ...start, deck: [] }
    expect(practiceAction(empty, 'guessed', T0)).toBe(empty)
  })
})

describe('practiceUndo', () => {
  const afterGuess = practiceAction(start, 'guessed', T0)

  it('takes a guess back: the card is on top again, counters and streak as before', () => {
    const streak2 = practiceAction(afterGuess, 'guessed', T0)
    const undone = practiceUndo(streak2, T0 + 1)
    expect(undone.deck.map((card) => card.id)).toEqual(afterGuess.deck.map((card) => card.id))
    expect(undone).toMatchObject({ guessed: 1, skipped: 0, streak: 1, last: null })
  })

  it('takes a skip back, the streak included', () => {
    const skipped = practiceAction(practiceAction(start, 'guessed', T0), 'skipped', T0)
    const undone = practiceUndo(skipped, T0 + 1)
    expect(undone.deck[0]?.id).toBe('test/2')
    expect(undone).toMatchObject({ guessed: 1, skipped: 0, streak: 1 })
  })

  it('takes back only the last action, once', () => {
    const undone = practiceUndo(practiceAction(afterGuess, 'skipped', T0), T0)
    expect(practiceUndoable(undone, T0)).toBeNull()
    expect(practiceUndo(undone, T0)).toBe(undone)
  })

  it('is possible only for a moment after the action, as in a game', () => {
    expect(practiceUndoable(afterGuess, T0 + UNDO_WINDOW_MS - 1)?.action).toBe('guessed')
    expect(practiceUndoable(afterGuess, T0 + UNDO_WINDOW_MS)).toBeNull()
    expect(practiceUndo(afterGuess, T0 + UNDO_WINDOW_MS)).toBe(afterGuess)
    expect(practiceUndoable(start, T0)).toBeNull()
  })
})
