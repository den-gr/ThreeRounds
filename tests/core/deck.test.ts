// Tests for core/deck.ts: duplicate removal, random draw, moving a card to the back and back again.
import { describe, expect, it } from 'vitest'
import {
  buildCardPool,
  cardKey,
  drawCards,
  moveBackToTop,
  moveTopToBack,
  normalizeText,
} from '@/core/deck'
import { makeCards, makePack, seededRng } from './helpers'

describe('normalizeText', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(normalizeText('  Café   Olé ')).toBe('cafe ole')
    expect(normalizeText('ÉCOLE')).toBe(normalizeText('école'))
  })
})

describe('buildCardPool', () => {
  it('gives every card a full id and its pack name', () => {
    const pool = buildCardPool([makePack('en-movies', ['Jaws'])])
    expect(pool).toEqual([{ id: cardKey('en-movies', '001'), text: 'Jaws', packName: 'en-movies' }])
    expect(pool[0]?.id).toBe('en-movies/001')
  })

  it('removes duplicate texts across packs, keeping the first one', () => {
    const pool = buildCardPool([
      makePack('en-a', ['Café', 'Paris']),
      makePack('en-b', ['cafe', 'PARIS ', 'Rome']),
    ])
    expect(pool.map((card) => card.text)).toEqual(['Café', 'Paris', 'Rome'])
    expect(pool[0]?.id).toBe('en-a/001')
  })

  it('removes duplicates inside one pack too', () => {
    expect(buildCardPool([makePack('en-a', ['Rome', 'rome'])])).toHaveLength(1)
  })
})

describe('drawCards', () => {
  const pool = makeCards(100)

  it('draws the requested number of different cards from the pool', () => {
    const drawn = drawCards(pool, 40, seededRng())
    expect(drawn).toHaveLength(40)
    expect(new Set(drawn.map((card) => card.id)).size).toBe(40)
    for (const card of drawn) expect(pool).toContainEqual(card)
  })

  it('draws at random: another seed gives other cards', () => {
    const ids = (seed: number) => drawCards(pool, 40, seededRng(seed)).map((card) => card.id)
    expect(ids(1)).not.toEqual(ids(2))
  })

  it('returns the whole pool when it is smaller than the request', () => {
    expect(drawCards(makeCards(10), 40, seededRng())).toHaveLength(10)
  })
})

describe('moveTopToBack', () => {
  it('moves the first card to the end', () => {
    expect(moveTopToBack(['a', 'b', 'c'])).toEqual(['b', 'c', 'a'])
  })

  it('leaves a deck of one or zero cards unchanged', () => {
    expect(moveTopToBack(['a'])).toEqual(['a'])
    expect(moveTopToBack([])).toEqual([])
  })
})

describe('moveBackToTop', () => {
  it('moves the last card to the top, undoing moveTopToBack', () => {
    expect(moveBackToTop(['b', 'c', 'a'])).toEqual(['a', 'b', 'c'])
    expect(moveBackToTop(moveTopToBack(['a', 'b', 'c']))).toEqual(['a', 'b', 'c'])
  })

  it('leaves a deck of one or zero cards unchanged', () => {
    expect(moveBackToTop(['a'])).toEqual(['a'])
    expect(moveBackToTop([])).toEqual([])
  })
})
