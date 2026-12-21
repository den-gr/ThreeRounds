// Tests for core/engine.ts, part 2: the review (with the card on screen at 0), Confirm, end of
// round (leftover time is lost), next round and end of game.
import { describe, expect, it } from 'vitest'
import {
  confirmReview,
  guess,
  skip,
  startNextRound,
  startTurn,
  timeUp,
  toggleReviewCard,
} from '@/core/engine'
import { scoresByRound, totalScores, turnPoints } from '@/core/scoring'
import type { GameState } from '@/core/types'
import { newGame, PLAY_FROM, playing, repeat, RULES, seededRng, T0, TIME_UP_AT } from './helpers'

const rng = seededRng()

/** A game in review after guessing `guesses` cards and then running out of time. */
function reviewAfter(guesses: number, cardCount = 5): GameState {
  return timeUp(repeat(playing({ cardCount }), guesses, guess, PLAY_FROM), TIME_UP_AT)
}

/** A 3 vs 2 game where Team A's player 2 empties the deck with `leftMs` on the clock. */
function deckEmptiedByA2(leftMs: number): GameState {
  const ready: GameState = { ...newGame({ cardCount: 3, players: [3, 2] }), nextPlayer: [2, 1] }
  return repeat(startTurn(ready, T0), 3, guess, TIME_UP_AT - leftMs)
}

describe('toggleReviewCard', () => {
  it('unticks a guessed card, and ticks it again', () => {
    const review = reviewAfter(2)
    const unticked = toggleReviewCard(review, 'test/1')
    expect(unticked.turn?.untickedCardIds).toEqual(['test/1'])
    expect(toggleReviewCard(unticked, 'test/1').turn?.untickedCardIds).toEqual([])
  })

  it('ignores cards that were not guessed in this turn', () => {
    const review = timeUp(skip(playing(), PLAY_FROM), TIME_UP_AT)
    expect(toggleReviewCard(review, 'test/1')).toBe(review) // skipped
    expect(toggleReviewCard(review, 'nope')).toBe(review)
  })

  it('works only in the review', () => {
    const state = guess(playing(), PLAY_FROM)
    expect(toggleReviewCard(state, 'test/1')).toBe(state)
  })
})

describe('the card on screen at 0', () => {
  it('is kept for the review, unticked, while it goes to the back of the deck', () => {
    const review = reviewAfter(2) // test/1 and test/2 guessed, test/3 on screen at 0
    expect(review.turn?.timeUpCard).toEqual({ id: 'test/3', counted: false })
    expect(review.deck).toEqual(['test/4', 'test/5', 'test/3'])
  })

  it('does not exist when the deck ran out before 0', () => {
    expect(deckEmptiedByA2(12_000).turn?.timeUpCard).toBeNull()
  })

  it('counts once ticked, and can be unticked again', () => {
    const ticked = toggleReviewCard(reviewAfter(2), 'test/3')
    expect(ticked.turn?.timeUpCard).toEqual({ id: 'test/3', counted: true })
    expect(ticked.turn && turnPoints(ticked.turn)).toBe(3)
    expect(toggleReviewCard(ticked, 'test/3').turn?.timeUpCard?.counted).toBe(false)
  })

  it('ticked: is solved on Confirm and leaves the deck', () => {
    const state = confirmReview(toggleReviewCard(reviewAfter(2), 'test/3'), rng)
    expect(state.history[0]?.solvedCardIds).toEqual(['test/1', 'test/2', 'test/3'])
    expect(state.deck).toEqual(['test/4', 'test/5'])
  })

  it('ticked along with an unticked guess: only the guess goes back into the deck', () => {
    const review = toggleReviewCard(toggleReviewCard(reviewAfter(2), 'test/3'), 'test/1')
    const state = confirmReview(review, rng)
    expect(state.history[0]?.solvedCardIds).toEqual(['test/2', 'test/3'])
    expect([...state.deck].sort()).toEqual(['test/1', 'test/4', 'test/5'])
  })

  it("ticked when it was the round's last card: the round ends", () => {
    const review = timeUp(playing({ cardCount: 1 }), TIME_UP_AT)
    expect(confirmReview(review, rng).phase).toBe('turnReady') // unticked: still in the deck
    expect(confirmReview(toggleReviewCard(review, 'test/1'), rng).phase).toBe('roundEnd')
  })
})

describe('confirmReview', () => {
  it('makes the points final in the history, without the unticked cards', () => {
    const state = confirmReview(toggleReviewCard(reviewAfter(3), 'test/2'), rng)
    expect(state.history).toHaveLength(1)
    expect(state.history[0]).toMatchObject({
      round: 1,
      team: 0,
      playerNumber: 1,
      solvedCardIds: ['test/1', 'test/3'],
    })
    expect(totalScores(state.history)).toEqual([2, 0])
  })

  it('puts unticked cards back into the deck', () => {
    const review = toggleReviewCard(reviewAfter(3), 'test/2')
    const state = confirmReview(review, rng)
    expect([...state.deck].sort()).toEqual(['test/2', 'test/4', 'test/5'])
  })

  it('keeps the deck order when nothing was unticked', () => {
    const review = reviewAfter(1)
    expect(confirmReview(review, rng).deck).toEqual(review.deck)
  })

  it('passes the turn to the other team and moves the rotation on', () => {
    const state = confirmReview(reviewAfter(1), rng)
    expect(state).toMatchObject({ phase: 'turnReady', currentTeam: 1, nextPlayer: [2, 1] })
    expect(state.turn).toBeNull()
  })

  it('also works for a turn with no guessed cards', () => {
    const state = confirmReview(reviewAfter(0), rng)
    expect(state.history[0]?.solvedCardIds).toEqual([])
    expect(state.phase).toBe('turnReady')
  })

  it('works only in the review', () => {
    const state = playing()
    expect(confirmReview(state, rng)).toBe(state)
  })
})

describe('end of round', () => {
  it('ends the round only after Confirm, not when the last card is guessed', () => {
    const lastGuessed = deckEmptiedByA2(12_000)
    expect(lastGuessed.phase).toBe('turnSummary')
    expect(confirmReview(lastGuessed, rng).phase).toBe('roundEnd')
  })

  it('reopens the round when the last card is unticked, and the other team plays', () => {
    const state = confirmReview(toggleReviewCard(deckEmptiedByA2(12_000), 'test/3'), rng)
    expect(state).toMatchObject({ phase: 'turnReady', round: 1, deck: ['test/3'] })
    expect(state.currentTeam).toBe(1)
  })

  it('loses the time left: the next round starts with the other team, for its full duration', () => {
    const roundEnd = confirmReview(deckEmptiedByA2(12_000), rng)
    expect(roundEnd).toMatchObject({ phase: 'roundEnd', currentTeam: 1, nextPlayer: [3, 1] })

    const nextTurn = startTurn(startNextRound(roundEnd, rng), T0)
    expect(nextTurn.turn).toMatchObject({
      team: 1,
      playerNumber: 1,
      durationMs: RULES.turnDurationMs,
    })
  })

  it('keeps each team rotation going across rounds', () => {
    const round2 = startNextRound(confirmReview(deckEmptiedByA2(12_000), rng), rng)
    const afterB = confirmReview(timeUp(startTurn(round2, T0), TIME_UP_AT), rng)
    expect(afterB).toMatchObject({ currentTeam: 0, nextPlayer: [3, 2] }) // Team A: player 3 next
  })
})

describe('startNextRound', () => {
  it('puts all cards back, reshuffled, and starts the next round', () => {
    const roundEnd = confirmReview(repeat(playing({ cardCount: 30 }), 30, guess, PLAY_FROM), rng)
    const state = startNextRound(roundEnd, seededRng(7))
    expect(state).toMatchObject({ phase: 'turnReady', round: 2 })
    expect([...state.deck].sort()).toEqual(state.cards.map((card) => card.id).sort())
    expect(state.deck).not.toEqual(state.cards.map((card) => card.id))
  })

  it('works only on the Round end screen', () => {
    const state = newGame()
    expect(startNextRound(state, rng)).toBe(state)
  })
})

describe('end of game', () => {
  it('ends the game when the deck is confirmed empty in round 3', () => {
    const lastRound: GameState = { ...newGame({ cardCount: 2 }), round: RULES.roundCount }
    const lastGuessed = repeat(startTurn(lastRound, T0), 2, guess, PLAY_FROM)
    expect(confirmReview(lastGuessed, rng).phase).toBe('gameEnd')
  })

  it('plays a whole game: every card scores once per round', () => {
    const cardCount = 7
    let state: GameState = newGame({ cardCount, players: [4, 3] })
    let now = T0
    let turns = 0
    while (state.phase !== 'gameEnd' && turns < 100) {
      if (state.phase === 'roundEnd') state = startNextRound(state, rng)
      state = startTurn(state, now)
      const playFrom = state.turn?.countdownEndsAt ?? now
      state = repeat(state, 2, guess, playFrom) // two guesses per turn, then time runs out
      if (state.phase === 'turnPlay') state = timeUp(state, state.turn?.endsAt ?? now)
      state = confirmReview(state, rng)
      now += 60_000
      turns++
    }
    expect(state.phase).toBe('gameEnd')
    expect(scoresByRound(state.history, RULES.roundCount).map((team) => team.length)).toEqual([
      3, 3,
    ])
    const [a, b] = scoresByRound(state.history, RULES.roundCount)
    for (let r = 0; r < RULES.roundCount; r++) expect((a[r] ?? 0) + (b[r] ?? 0)).toBe(cardCount)
    expect(totalScores(state.history)[0] + totalScores(state.history)[1]).toBe(3 * cardCount)
  })
})
