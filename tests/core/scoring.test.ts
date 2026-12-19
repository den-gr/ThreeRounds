// Tests for core/scoring.ts: points come only from solved, confirmed cards; the review list.
import { describe, expect, it } from 'vitest'
import {
  reviewCards,
  scoresByRound,
  solvedCardIds,
  totalScores,
  turnPoints,
  winner,
} from '@/core/scoring'
import type { ConfirmedTurn, TeamIndex, TurnLogEntry, TurnAction } from '@/core/types'

const entry = (cardId: string, action: TurnAction): TurnLogEntry => ({
  cardId,
  action,
  at: 0,
  team: 0,
  playerNumber: 1,
})

const confirmed = (round: number, team: TeamIndex, points: number): ConfirmedTurn => ({
  round,
  team,
  playerNumber: 1,
  log: [],
  solvedCardIds: Array.from({ length: points }, (_, i) => `c${i}`),
})

describe('solvedCardIds and turnPoints', () => {
  const turn = {
    log: [
      entry('a', 'guessed'),
      entry('b', 'skipped'),
      entry('c', 'guessed'),
      entry('d', 'guessed'),
    ],
    untickedCardIds: ['c'],
  }

  it('counts guessed cards, not skipped or unticked ones', () => {
    expect(solvedCardIds(turn)).toEqual(['a', 'd'])
    expect(turnPoints(turn)).toBe(2)
  })

  it('is 0 for a turn with no guesses', () => {
    expect(turnPoints({ log: [entry('a', 'skipped')], untickedCardIds: [] })).toBe(0)
  })
})

describe('reviewCards', () => {
  const cards = ['a', 'b', 'c'].map((id) => ({ id, text: `Card ${id}`, packName: 'Test' }))

  it('lists the guessed cards in order, with their text and tick', () => {
    const turn = {
      log: [entry('c', 'guessed'), entry('b', 'skipped'), entry('a', 'guessed')],
      untickedCardIds: ['a'],
    }
    expect(reviewCards(cards, turn)).toEqual([
      { id: 'c', text: 'Card c', counted: true },
      { id: 'a', text: 'Card a', counted: false },
    ])
  })

  it('is empty for a turn with no guesses', () => {
    expect(reviewCards(cards, { log: [entry('a', 'skipped')], untickedCardIds: [] })).toEqual([])
  })
})

describe('scoresByRound and totalScores', () => {
  const history = [confirmed(1, 0, 3), confirmed(1, 1, 2), confirmed(1, 0, 1), confirmed(2, 1, 4)]

  it('adds up the points per team per round', () => {
    expect(scoresByRound(history, 3)).toEqual([
      [4, 0, 0],
      [2, 4, 0],
    ])
  })

  it('adds up the totals', () => {
    expect(totalScores(history)).toEqual([4, 6])
    expect(totalScores([])).toEqual([0, 0])
  })
})

describe('winner', () => {
  it('is the team with more points', () => {
    expect(winner([confirmed(1, 0, 5), confirmed(1, 1, 3)])).toBe(0)
    expect(winner([confirmed(1, 0, 1), confirmed(3, 1, 3)])).toBe(1)
  })

  it('is a draw when the totals are equal', () => {
    expect(winner([confirmed(1, 0, 3), confirmed(2, 1, 3)])).toBe('draw')
    expect(winner([])).toBe('draw')
  })
})
