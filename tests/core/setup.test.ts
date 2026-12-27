// Tests for core/setup.ts: card counts the packs can fill, team names and sizes, default packs,
// packs switched on in Settings, and the reasons Start is refused (GAMEPLAY §3, §9).
import { describe, expect, it } from 'vitest'
import {
  CARD_COUNT_STEP,
  DEFAULT_CARD_COUNT,
  MAX_CARD_COUNT,
  MAX_PLAYERS_PER_TEAM,
  MIN_CARD_COUNT,
  MIN_CARDS_TO_START,
  MIN_PLAYERS_PER_TEAM,
  RECOMMENDED_MAX_PLAYERS,
  TEAM_NAME_MAX_LENGTH,
} from '@/config/game.config'
import {
  cleanTeamName,
  copyTeams,
  defaultPackIds,
  isValidCardCount,
  isValidPlayerCount,
  maxCardCount,
  sameTeamNames,
  setupProblem,
  switchedOnAdultPacks,
  switchedOnPacks,
  switchPack,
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
    secret: false,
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

describe('card counts (the slider)', () => {
  it('accepts only whole counts from the minimum to the maximum, on a step', () => {
    expect(isValidCardCount(MIN_CARD_COUNT)).toBe(true)
    expect(isValidCardCount(MIN_CARD_COUNT + CARD_COUNT_STEP)).toBe(true)
    expect(isValidCardCount(MAX_CARD_COUNT)).toBe(true)
    expect(isValidCardCount(DEFAULT_CARD_COUNT)).toBe(true)
    expect(isValidCardCount(MIN_CARD_COUNT - CARD_COUNT_STEP)).toBe(false)
    expect(isValidCardCount(MAX_CARD_COUNT + CARD_COUNT_STEP)).toBe(false)
    expect(isValidCardCount(MIN_CARD_COUNT + 1)).toBe(false) // between two steps
    expect(isValidCardCount(22.5)).toBe(false)
    expect(isValidCardCount('40')).toBe(false)
  })

  it('ends the slider at the maximum when the packs have more cards', () => {
    expect(maxCardCount(MAX_CARD_COUNT)).toBe(MAX_CARD_COUNT)
    expect(maxCardCount(300)).toBe(MAX_CARD_COUNT)
  })

  it('ends it at the largest step the packs can fill', () => {
    expect(maxCardCount(40)).toBe(40) // a 40-card pack alone: up to 40
    expect(maxCardCount(43)).toBe(40) // rounded down to a step
    expect(maxCardCount(49)).toBe(45)
    expect(maxCardCount(24)).toBe(MIN_CARD_COUNT) // only one value left
  })

  it('never ends it below the minimum, even with too few cards (Start is refused then)', () => {
    expect(maxCardCount(MIN_CARD_COUNT - 1)).toBe(MIN_CARD_COUNT)
    expect(maxCardCount(0)).toBe(MIN_CARD_COUNT)
  })

  it('gives only valid counts, whatever the number of cards', () => {
    for (let pool = 0; pool <= MAX_CARD_COUNT + CARD_COUNT_STEP; pool++) {
      expect(isValidCardCount(maxCardCount(pool))).toBe(true)
    }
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

  it('copies both teams, so changing the copy never changes the original', () => {
    const original = setup().teams
    const copy = copyTeams(original)
    expect(copy).toEqual(original)
    copy[0].name = 'Owls'
    expect(original[0].name).toBe('Cats')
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

describe('packs switched on in Settings', () => {
  const packs = [pack('en-a'), pack('en-b'), pack('en-adult', true)]
  const ids = (list: PackInfo[]) => list.map((p) => p.id)

  it('are the non-adult packs not switched off', () => {
    expect(ids(switchedOnPacks(packs, []))).toEqual(['en-a', 'en-b'])
    expect(ids(switchedOnPacks(packs, ['en-a']))).toEqual(['en-b'])
  })

  it('are all of them if every one is off (old saved settings)', () => {
    expect(ids(switchedOnPacks(packs, ['en-a', 'en-b']))).toEqual(['en-a', 'en-b'])
  })

  it('switch off and on again', () => {
    expect(switchPack(packs, [], 'en-a', false)).toEqual(['en-a'])
    expect(switchPack(packs, ['en-a'], 'en-a', true)).toEqual([])
  })

  it('keep at least one pack on', () => {
    expect(switchPack(packs, ['en-a'], 'en-b', false)).toEqual(['en-a'])
  })

  it('never list unknown packs as switched off', () => {
    expect(switchPack(packs, [], 'en-gone', false)).toEqual([])
  })

  it('keep adult packs in their own list, which may be empty', () => {
    expect(ids(switchedOnAdultPacks(packs, []))).toEqual(['en-adult'])
    const off = switchPack(packs, [], 'en-adult', false)
    expect(off).toEqual(['en-adult'])
    expect(switchedOnAdultPacks(packs, off)).toEqual([])
    expect(ids(switchedOnPacks(packs, off))).toEqual(['en-a', 'en-b']) // the others are untouched
    expect(switchPack(packs, off, 'en-adult', true)).toEqual([])
  })

  it('switch adult packs off even when only one other pack is on', () => {
    expect(switchPack(packs, ['en-a'], 'en-adult', false)).toEqual(['en-a', 'en-adult'])
  })
})

describe('setupProblem', () => {
  it('allows a valid setup', () => {
    expect(setupProblem(setup(), 60)).toBeNull()
  })

  it('names the first reason Start is refused', () => {
    expect(setupProblem(setup({ packIds: [] }), 0)).toBe('noPacks')
    expect(setupProblem(setup(), MIN_CARDS_TO_START - 1)).toBe('notEnoughCards')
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
