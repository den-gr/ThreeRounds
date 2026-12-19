// Tests for core/engine.ts, part 1: creating a game and playing a turn
// (countdown, guess, skip, time up, pause and resume).
import { describe, expect, it } from 'vitest'
import {
  createGame,
  currentCard,
  guess,
  pauseTurn,
  resumeTurn,
  skip,
  startTurn,
  timeLeftMs,
  timeUp,
} from '@/core/engine'
import type { GameState, Team } from '@/core/types'
import {
  makeCards,
  newGame,
  PLAY_FROM,
  playing,
  repeat,
  RULES,
  seededRng,
  T0,
  TIME_UP_AT,
} from './helpers'

const teams: [Team, Team] = [
  { name: 'Team A', playerCount: 2 },
  { name: 'Team B', playerCount: 3 },
]
const turnOf = (state: GameState) => {
  if (!state.turn) throw new Error('expected a turn')
  return state.turn
}

describe('createGame', () => {
  const pool = makeCards(100)

  it('draws the chosen number of random cards and starts on the Ready screen of round 1', () => {
    const state = createGame({ teams, cardCount: 40, rules: RULES }, pool, seededRng())
    expect(state.cards).toHaveLength(40)
    expect(state.deck).toEqual(state.cards.map((card) => card.id))
    expect(state).toMatchObject({ phase: 'turnReady', round: 1, nextPlayer: [1, 1], turn: null })
    expect(state.currentTeam).toBe(state.startingTeam)
    expect(state.history).toEqual([])
  })

  it('picks different cards and both starting teams across different random seeds', () => {
    const games = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) =>
      createGame({ teams, cardCount: 40, rules: RULES }, pool, seededRng(seed)),
    )
    expect(games[0]?.deck).not.toEqual(games[1]?.deck)
    expect(new Set(games.map((g) => g.startingTeam))).toEqual(new Set([0, 1]))
  })
})

describe('startTurn', () => {
  it('starts the 3-2-1 countdown, then a timer of the normal duration', () => {
    const turn = turnOf(startTurn(newGame({ startingTeam: 1 }), T0))
    expect(turn).toMatchObject({
      team: 1,
      playerNumber: 1,
      durationMs: RULES.turnDurationMs,
      countdownEndsAt: PLAY_FROM,
      endsAt: TIME_UP_AT,
    })
  })

  it('does nothing outside the Ready screen', () => {
    const state = playing()
    expect(startTurn(state, T0)).toBe(state)
  })
})

describe('guess', () => {
  it('solves the card on screen, shows the next one and logs who guessed it when', () => {
    const state = guess(playing({ startingTeam: 1 }), PLAY_FROM + 500)
    expect(state.deck[0]).toBe('test/2')
    expect(currentCard(state)?.text).toBe('Card 2')
    expect(turnOf(state).log).toEqual([
      { cardId: 'test/1', action: 'guessed', at: PLAY_FROM + 500, team: 1, playerNumber: 1 },
    ])
  })

  it('is ignored during the 3-2-1 countdown', () => {
    const state = playing()
    expect(guess(state, PLAY_FROM - 1)).toBe(state)
  })

  it('is ignored at 0 and after: a guess counts only before 0', () => {
    const state = playing()
    expect(guess(state, TIME_UP_AT)).toBe(state)
    expect(guess(state, TIME_UP_AT - 1)).not.toBe(state)
  })

  it('ends the turn when the deck becomes empty, even with time left', () => {
    const state = repeat(playing({ cardCount: 3 }), 3, guess, TIME_UP_AT - 12_000)
    expect(state.phase).toBe('turnSummary')
    expect(state.deck).toEqual([])
  })
})

describe('skip', () => {
  it('moves the card on screen to the back of the deck and logs it', () => {
    const state = skip(playing({ cardCount: 3 }), PLAY_FROM)
    expect(state.deck).toEqual(['test/2', 'test/3', 'test/1'])
    expect(turnOf(state).log[0]).toMatchObject({ cardId: 'test/1', action: 'skipped' })
  })

  it('loops: skipped cards come back once the deck has gone round', () => {
    const start = playing({ cardCount: 3 })
    expect(repeat(start, 3, skip, PLAY_FROM).deck).toEqual(start.deck)
    expect(turnOf(repeat(start, 7, skip, PLAY_FROM)).log).toHaveLength(7)
  })

  it('does nothing on the last card (it would spring back)', () => {
    const lastCard = repeat(playing({ cardCount: 3 }), 2, guess, PLAY_FROM)
    expect(lastCard.deck).toHaveLength(1)
    expect(skip(lastCard, PLAY_FROM)).toBe(lastCard)
  })

  it('is ignored during the countdown and after 0', () => {
    const state = playing()
    expect(skip(state, T0)).toBe(state)
    expect(skip(state, TIME_UP_AT)).toBe(state)
  })
})

describe('timeUp', () => {
  it('is ignored before 0', () => {
    const state = playing()
    expect(timeUp(state, TIME_UP_AT - 1)).toBe(state)
  })

  it('opens the review and sends the card on screen to the back of the deck', () => {
    const state = timeUp(guess(playing({ cardCount: 4 }), PLAY_FROM), TIME_UP_AT)
    expect(state.phase).toBe('turnSummary')
    expect(state.deck).toEqual(['test/3', 'test/4', 'test/2'])
  })
})

describe('pauseTurn and resumeTurn', () => {
  it('goes back to Ready when paused during the countdown (the turn had not started)', () => {
    const state = pauseTurn(playing(), PLAY_FROM - 1)
    expect(state.phase).toBe('turnReady')
    expect(state.turn).toBeNull()
  })

  it('saves the remaining time, and the time spent paused does not count', () => {
    const paused = pauseTurn(playing(), PLAY_FROM + 10_000)
    expect(paused.phase).toBe('turnPaused')
    expect(turnOf(paused).remainingMs).toBe(20_000)

    const resumeAt = PLAY_FROM + 500_000 // a long pause
    const resumed = resumeTurn(paused, resumeAt)
    expect(resumed.phase).toBe('turnPlay')
    expect(turnOf(resumed)).toMatchObject({ endsAt: resumeAt + 20_000, remainingMs: null })
    expect(guess(resumed, resumeAt)).not.toBe(resumed)
    expect(timeUp(resumed, resumeAt + 20_000).phase).toBe('turnSummary')
  })

  it('keeps the log and the deck through a pause', () => {
    const before = guess(playing(), PLAY_FROM)
    const after = resumeTurn(pauseTurn(before, PLAY_FROM + 1), PLAY_FROM + 9_999)
    expect(after.deck).toEqual(before.deck)
    expect(turnOf(after).log).toEqual(turnOf(before).log)
  })

  it('ends the turn as if time ran out when nothing was left', () => {
    expect(pauseTurn(playing(), TIME_UP_AT).phase).toBe('turnSummary')
  })

  it('only pauses a running turn and only resumes a paused one', () => {
    const ready = newGame()
    expect(pauseTurn(ready, T0)).toBe(ready)
    const running = playing()
    expect(resumeTurn(running, PLAY_FROM)).toBe(running)
  })
})

describe('timeLeftMs', () => {
  it('shows the full time during the countdown, then counts down to 0', () => {
    const turn = turnOf(playing())
    expect(timeLeftMs(turn, T0)).toBe(RULES.turnDurationMs)
    expect(timeLeftMs(turn, PLAY_FROM + 10_000)).toBe(20_000)
    expect(timeLeftMs(turn, TIME_UP_AT + 5_000)).toBe(0)
  })

  it('shows the saved time while paused', () => {
    const paused = turnOf(pauseTurn(playing(), PLAY_FROM + 1_000))
    expect(timeLeftMs(paused, PLAY_FROM + 999_999)).toBe(29_000)
  })
})

describe('immutability', () => {
  it('never changes the state it was given', () => {
    const start = playing({ cardCount: 3 })
    const snapshot = structuredClone(start)
    skip(start, PLAY_FROM)
    guess(start, PLAY_FROM)
    pauseTurn(start, PLAY_FROM)
    timeUp(start, TIME_UP_AT)
    expect(start).toEqual(snapshot)
  })
})
