// Tests for core/practice.ts: the practice deck loops forever, counts actions, and never shows a
// card of the game in progress (GAMEPLAY §8).
import { describe, expect, it } from 'vitest'
import {
  canPracticeSkip,
  practiceAction,
  practicePool,
  startPractice,
  type PracticeState,
} from '@/core/practice'
import { makeCards, seededRng } from './helpers'

const cards = makeCards(4)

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
    expect(state).toMatchObject({ guessed: 0, skipped: 0, streak: 0 })
  })
})

describe('practiceAction', () => {
  const start: PracticeState = { deck: cards, guessed: 0, skipped: 0, streak: 0 }

  it('sends a guessed card to the back and counts it', () => {
    const state = practiceAction(start, 'guessed')
    expect(state.deck.map((card) => card.id)).toEqual(['test/2', 'test/3', 'test/4', 'test/1'])
    expect(state).toMatchObject({ guessed: 1, skipped: 0, streak: 1 })
  })

  it('sends a skipped card to the back, counts it and ends the streak', () => {
    const twoGuesses = practiceAction(practiceAction(start, 'guessed'), 'guessed')
    const state = practiceAction(twoGuesses, 'skipped')
    expect(state.deck[state.deck.length - 1]?.id).toBe('test/3')
    expect(state).toMatchObject({ guessed: 2, skipped: 1, streak: 0 })
  })

  it('loops forever: the cards come back in turn', () => {
    let state = start
    for (let i = 0; i < cards.length; i++) state = practiceAction(state, 'guessed')
    expect(state.deck).toEqual(cards)
    expect(state.guessed).toBe(cards.length)
  })

  it('refuses Skip on the last card, as in a game', () => {
    const one: PracticeState = { ...start, deck: makeCards(1) }
    expect(canPracticeSkip(one)).toBe(false)
    expect(practiceAction(one, 'skipped')).toBe(one)
    expect(canPracticeSkip(start)).toBe(true)
  })

  it('does nothing without cards', () => {
    const empty: PracticeState = { ...start, deck: [] }
    expect(practiceAction(empty, 'guessed')).toBe(empty)
  })
})
