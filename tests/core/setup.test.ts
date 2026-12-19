// Tests for core/setup.ts: card counts the packs can fill, team names and sizes, default packs,
// and the reasons Start is refused (GAMEPLAY §3).
import { describe, expect, it } from 'vitest'
import {
  CARD_COUNT_OPTIONS,
  MAX_PLAYERS_PER_TEAM,
  MIN_PLAYERS_PER_TEAM,
  RECOMMENDED_MAX_PLAYERS,
  TEAM_NAME_MAX_LENGTH,
} from '@/config/game.config'
import {
  availableCardCounts,
  cleanTeamName,
  defaultPackIds,
  fitCardCount,
  isValidPlayerCount,
  sameTeamNames,
  setupProblem,
  tooManyPlayers,
} from '@/core/setup'
import type { GameSetup, PackInfo } from '@/core/types'

function pack(id: string, adult = false): PackInfo {
  return {
    id,
    language: 'en',
    name: id,
    description: '',
    version: 1,
    adult,
    cardCount: 60,
    path: '',
  }
}

const setup = (changes: Partial<GameSetup> = {}): GameSetup => ({
  packIds: ['en-a'],
  cardCount: 40,
  teams: [
    { name: 'Cats', playerCount: 2 },
    { name: 'Dogs', playerCount: 2 },
  ],
  ...changes,
})

describe('card counts', () => {
  it('offers only the counts the packs can fill', () => {
    expect(availableCardCounts(100)).toEqual([...CARD_COUNT_OPTIONS])
    expect(availableCardCounts(45)).toEqual([30, 40])
    expect(availableCardCounts(29)).toEqual([])
  })

  it("keeps the players' choice when possible, else the largest count that fits", () => {
    expect(fitCardCount(40, 100)).toBe(40)
    expect(fitCardCount(50, 45)).toBe(40)
    expect(fitCardCount(50, 30)).toBe(30)
    expect(fitCardCount(40, 10)).toBe(CARD_COUNT_OPTIONS[0])
  })
})

describe('teams', () => {
  it('trims names, cuts them to the maximum length and uses the default when empty', () => {
    expect(cleanTeamName('  Cats  ', 'Team A')).toBe('Cats')
    expect(cleanTeamName('   ', 'Team A')).toBe('Team A')
    expect(cleanTeamName('x'.repeat(TEAM_NAME_MAX_LENGTH + 5), 'Team A')).toHaveLength(
      TEAM_NAME_MAX_LENGTH,
    )
  })

  it('accepts only whole player counts within the limits', () => {
    expect(isValidPlayerCount(MIN_PLAYERS_PER_TEAM)).toBe(true)
    expect(isValidPlayerCount(MAX_PLAYERS_PER_TEAM)).toBe(true)
    expect(isValidPlayerCount(MIN_PLAYERS_PER_TEAM - 1)).toBe(false)
    expect(isValidPlayerCount(MAX_PLAYERS_PER_TEAM + 1)).toBe(false)
    expect(isValidPlayerCount(2.5)).toBe(false)
    expect(isValidPlayerCount('3')).toBe(false)
  })

  it('treats names differing only in case, accents or spaces as the same', () => {
    expect(sameTeamNames('Team A', 'team a')).toBe(true)
    expect(sameTeamNames('Équipe', 'equipe')).toBe(true)
    expect(sameTeamNames('Team  A', 'Team A')).toBe(true)
    expect(sameTeamNames('Team A', 'Team B')).toBe(false)
  })

  it('hints above the recommended number of players', () => {
    const team = (playerCount: number) => ({ name: '', playerCount })
    const half = RECOMMENDED_MAX_PLAYERS / 2
    expect(tooManyPlayers([team(half), team(half)])).toBe(false)
    expect(tooManyPlayers([team(half), team(half + 1)])).toBe(true)
  })
})

describe('default packs', () => {
  const offered = [pack('en-a'), pack('en-b'), pack('en-adult', true)]

  it('selects the last used packs that are still offered', () => {
    expect(defaultPackIds(['en-b', 'en-gone'], offered)).toEqual(['en-b'])
  })

  it('selects every non-adult pack the first time, or when none of the last ones is left', () => {
    expect(defaultPackIds([], offered)).toEqual(['en-a', 'en-b'])
    expect(defaultPackIds(['en-gone'], offered)).toEqual(['en-a', 'en-b'])
  })

  it('never pre-selects an adult pack, even if it was used last', () => {
    expect(defaultPackIds(['en-adult'], offered)).toEqual(['en-a', 'en-b'])
  })
})

describe('setupProblem', () => {
  it('allows a valid setup', () => {
    expect(setupProblem(setup(), 60)).toBeNull()
  })

  it('names the first reason Start is refused', () => {
    expect(setupProblem(setup({ packIds: [] }), 0)).toBe('noPacks')
    expect(setupProblem(setup(), 29)).toBe('notEnoughCards')
    expect(setupProblem(setup({ cardCount: 50 }), 45)).toBe('cardCountTooHigh')
    const sameNames = setup({
      teams: [
        { name: 'Cats', playerCount: 2 },
        { name: 'CATS', playerCount: 2 },
      ],
    })
    expect(setupProblem(sameNames, 60)).toBe('sameTeamNames')
  })
})
