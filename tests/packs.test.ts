// Checks every card pack file in src/packs/ (TECHNICAL §6.2): a broken pack fails the tests (and
// so the deploy) instead of being silently skipped in the app.
import { describe, expect, it } from 'vitest'
import { RECOMMENDED_PACK_SIZE } from '@/config/game.config'
import { validatePack } from '@/core/validation'
import { listPacks } from '@/services/packs.service'

const files = Object.entries(
  import.meta.glob<unknown>('/src/packs/*/*.json', { eager: true, import: 'default' }),
)

describe.each(files)('%s', (path, data) => {
  // path looks like "/src/packs/en/movies.json"
  const [folder = '', file = ''] = path.split('/').slice(-2)
  const { pack, errors } = validatePack(data, path)

  it('follows the pack rules', () => {
    expect(errors).toEqual([])
  })

  it('has the language of its folder and an id made of language and file name', () => {
    expect(pack?.language).toBe(folder)
    expect(pack?.id).toBe(`${folder}-${file.replace(/\.json$/, '')}`)
  })
})

describe('all packs', () => {
  it('have different ids', () => {
    const ids = files.map(([, data]) => validatePack(data, '').pack?.id)
    expect(new Set(ids).size).toBe(files.length)
  })

  it('are all in the pack index used by the app', () => {
    expect(listPacks()).toHaveLength(files.length)
  })

  it(`include at least 2 non-adult English packs of ${RECOMMENDED_PACK_SIZE}+ cards (v1)`, () => {
    const starters = listPacks().filter(
      (p) => p.language === 'en' && !p.adult && p.cardCount >= RECOMMENDED_PACK_SIZE,
    )
    expect(starters.length).toBeGreaterThanOrEqual(2)
  })
})
