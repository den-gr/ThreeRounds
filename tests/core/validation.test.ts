// Tests for core/validation.ts: pack file checks and the saved-game shape check.
import { describe, expect, it } from 'vitest'
import { createGame } from '@/core/engine'
import { isGameSetup, isGameState, toPackInfo, validatePack } from '@/core/validation'
import { CARD_TEXT_MAX_LENGTH } from '@/config/game.config'
import { makeCards, makePack, RULES, seededRng } from './helpers'

const errorsOf = (data: unknown) => validatePack(data, 'en/test.json').errors

describe('validatePack', () => {
  const valid = makePack('en-test', ['Paris', 'Rome'])

  it('accepts a valid pack and returns it', () => {
    expect(validatePack(valid, 'en/test.json')).toEqual({ pack: valid, errors: [] })
  })

  it('accepts a pack with "adult": true', () => {
    expect(errorsOf({ ...valid, adult: true })).toEqual([])
  })

  it('accepts "secret": true or false, nothing else', () => {
    expect(errorsOf({ ...valid, secret: true })).toEqual([])
    expect(errorsOf({ ...valid, secret: 'yes' })).toHaveLength(1)
  })

  it('reports each problem with the file name', () => {
    const errors = errorsOf({ ...valid, id: 'movies', version: 0, adult: 'yes' })
    expect(errors).toHaveLength(3)
    for (const error of errors) expect(error.startsWith('en/test.json:')).toBe(true)
  })

  it('needs the id to start with the language', () => {
    expect(errorsOf({ ...valid, id: 'it-test' })).toHaveLength(1)
  })

  it('rejects things that are not packs', () => {
    expect(errorsOf(null)).toHaveLength(1)
    expect(errorsOf([])).toHaveLength(1)
    expect(errorsOf({ ...valid, cards: [] })).toHaveLength(1)
  })

  it('checks every card: id, text length, spaces, duplicates', () => {
    const tooLong = 'x'.repeat(CARD_TEXT_MAX_LENGTH + 1)
    const pack = {
      ...valid,
      cards: [
        { id: '001', text: 'Paris' },
        { id: '001', text: 'Rome' }, // id used twice
        { id: '003', text: tooLong },
        { id: '004', text: ' Oslo' }, // leading space
        { id: '005', text: 'paris' }, // same text as 001
        { id: '006', text: '' },
        { text: 'Bern' }, // no id
      ],
    }
    expect(errorsOf(pack)).toHaveLength(6)
  })

  it('allows exactly the maximum text length', () => {
    const pack = { ...valid, cards: [{ id: '001', text: 'x'.repeat(CARD_TEXT_MAX_LENGTH) }] }
    expect(errorsOf(pack)).toEqual([])
  })
})

describe('toPackInfo', () => {
  it('keeps everything but the cards, and counts them', () => {
    expect(toPackInfo(makePack('en-test', ['a', 'b', 'c']), '/src/packs/en/test.json')).toEqual({
      id: 'en-test',
      language: 'en',
      name: 'en-test',
      description: '',
      version: 1,
      adult: false,
      secret: false,
      cardCount: 3,
      path: '/src/packs/en/test.json',
    })
  })
})

describe('isGameState and isGameSetup', () => {
  const teams = [
    { name: 'A', playerCount: 2 },
    { name: 'B', playerCount: 2 },
  ] as const
  const game = createGame(
    { teams: [{ ...teams[0] }, { ...teams[1] }], cardCount: 5, rules: RULES },
    makeCards(10),
    seededRng(),
  )

  it('accepts a real game, also after a save/load round trip', () => {
    expect(isGameState(game)).toBe(true)
    expect(isGameState(JSON.parse(JSON.stringify(game)))).toBe(true)
  })

  it('rejects corrupted data', () => {
    expect(isGameState(null)).toBe(false)
    expect(isGameState('game')).toBe(false)
    expect(isGameState({ ...game, phase: 'flying' })).toBe(false)
    expect(isGameState({ ...game, deck: 'test/1' })).toBe(false)
    expect(isGameState({ ...game, teams: [game.teams[0]] })).toBe(false)
  })

  it('checks a setup', () => {
    const setup = { packIds: ['en-movies'], cardCount: 40, teams: [teams[0], teams[1]] }
    expect(isGameSetup(setup)).toBe(true)
    expect(isGameSetup({ ...setup, packIds: [1] })).toBe(false)
    expect(isGameSetup({ ...setup, teams: [] })).toBe(false)
  })
})
