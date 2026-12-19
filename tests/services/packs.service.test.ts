// Tests for services/packs.service.ts: the pack list without cards, the language rule, and
// loading a pack's cards only when asked.
import { describe, expect, it } from 'vitest'
import {
  findPack,
  listPacks,
  loadPack,
  loadPacks,
  packsForLanguage,
} from '@/services/packs.service'

describe('pack list', () => {
  it('lists the packs with their card counts but without cards', () => {
    const movies = findPack('en-movies')
    expect(movies).toMatchObject({ language: 'en', name: 'Movies', adult: false })
    expect(movies?.cardCount).toBeGreaterThan(0)
    expect(movies).not.toHaveProperty('cards')
    expect(listPacks().map((pack) => pack.id)).toContain('en-famous-people')
  })

  it('offers the packs of the UI language', () => {
    const ids = packsForLanguage('en').map((pack) => pack.id)
    expect(ids).toEqual(expect.arrayContaining(['en-movies', 'en-famous-people']))
  })

  it('falls back to the English packs for a language without packs', () => {
    expect(packsForLanguage('xx')).toEqual(packsForLanguage('en'))
  })
})

describe('loading cards', () => {
  it('loads a pack with all its cards', async () => {
    const pack = await loadPack('en-movies')
    expect(pack?.cards).toHaveLength(findPack('en-movies')?.cardCount ?? -1)
  })

  it('loads each pack once, and gives the same pack on later calls', async () => {
    expect(await loadPack('en-movies')).toBe(await loadPack('en-movies'))
  })

  it('leaves out unknown packs and keeps the requested order', async () => {
    const packs = await loadPacks(['en-famous-people', 'xx-nope', 'en-movies'])
    expect(packs.map((pack) => pack.id)).toEqual(['en-famous-people', 'en-movies'])
  })
})
