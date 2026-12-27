// Tests for stores/settings.store.ts: defaults, checking saved values, the phone's language on the
// first start, packs switched on and off (18+ ones too), secret packs, never remembering adult packs.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_CARD_COUNT, MIN_CARD_COUNT } from '@/config/game.config'
import { STORAGE_KEYS } from '@/config/storage.config'
import type { PackInfo } from '@/core/types'
import { locale, setLocale } from '@/i18n'
import { defaultSettings, sanitizeSettings, useSettingsStore } from '@/stores/settings.store'
import { createMemoryStorage } from '../support/memoryStorage'

// One fake adult pack next to the real ones, to check it is never remembered.
const adultPack: PackInfo = {
  id: 'en-adult-test',
  language: 'en',
  name: 'Adult test',
  description: '',
  version: 1,
  adult: true,
  secret: false,
  cardCount: 60,
  path: '/src/packs/en/adult-test.json',
}
vi.mock('@/services/packs.service', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/services/packs.service')>()
  return {
    ...real,
    findPack: (id: string) => (id === adultPack.id ? adultPack : real.findPack(id)),
  }
})

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage())
  setActivePinia(createPinia())
})
afterEach(() => {
  vi.unstubAllGlobals()
  setLocale('en') // the store changes the shared current language
})

const teams = [
  { name: 'Cats', playerCount: 3 },
  { name: 'Dogs', playerCount: 4 },
] as const

describe('sanitizeSettings', () => {
  it('gives the defaults for missing or broken data', () => {
    expect(sanitizeSettings(undefined)).toEqual(defaultSettings())
    expect(sanitizeSettings('nonsense')).toEqual(defaultSettings())
    expect(defaultSettings()).toMatchObject({ cardCount: DEFAULT_CARD_COUNT, soundOn: true })
  })

  it('keeps valid fields and replaces only the invalid ones', () => {
    const result = sanitizeSettings({
      uiLocale: 'xx', // not supported
      lastPackIds: ['en-movies', 'xx-gone', adultPack.id, 7],
      cardCount: 37, // not a step of the slider
      teams: [
        { name: '  Cats  ', playerCount: 3 },
        { name: '', playerCount: 99 },
      ],
      soundOn: false,
      packsOff: ['en-animals', adultPack.id, 'xx-gone'],
      firstLaunchHintSeen: 'yes',
      practiceHintSeen: true, // a setting of older versions, dropped
    })
    expect(result).toEqual({
      ...defaultSettings(),
      lastPackIds: ['en-movies'],
      teams: [{ name: 'Cats', playerCount: 3 }, defaultSettings().teams[1]],
      soundOn: false,
      packsOff: ['en-animals', adultPack.id], // an 18+ pack switched off stays off
    })
  })

  it('keeps any card count of the slider, also the ones the old chips did not have', () => {
    expect(sanitizeSettings({ cardCount: MIN_CARD_COUNT }).cardCount).toBe(MIN_CARD_COUNT)
    expect(sanitizeSettings({ cardCount: 25 }).cardCount).toBe(25)
    expect(sanitizeSettings({ cardCount: 30 }).cardCount).toBe(30) // saved by older versions
  })
})

describe('useSettingsStore', () => {
  it('saves every change', () => {
    useSettingsStore().setSoundOn(false)
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) ?? '{}')
    expect(saved.soundOn).toBe(false)
  })

  it('reads the saved settings when the app starts again', () => {
    useSettingsStore().markFirstLaunchHintSeen()
    setActivePinia(createPinia()) // like a reload
    expect(useSettingsStore().settings.firstLaunchHintSeen).toBe(true)
  })

  it('switches packs off and on, keeping at least one on and never listing adult packs', () => {
    const store = useSettingsStore()
    const ids = () => store.packsOn.map((pack) => pack.id)
    const all = ids()
    expect(all).toContain('en-movies')
    expect(store.packsOn.every((pack) => !pack.adult)).toBe(true)

    store.setPackOn('en-movies', false)
    expect(ids()).not.toContain('en-movies')
    for (const id of all) store.setPackOn(id, false)
    expect(ids()).toHaveLength(1) // the last one stays on

    store.setPackOn('en-movies', true)
    expect(ids()).toContain('en-movies')
    setActivePinia(createPinia()) // like a reload
    expect(useSettingsStore().settings.packsOff).toEqual(store.settings.packsOff)
  })

  it('switches 18+ packs off and on in their own list, all of them if wanted', () => {
    const store = useSettingsStore()
    const adultIds = () => store.adultPacksOn.map((pack) => pack.id)
    expect(adultIds()).toEqual(['en-after-dark'])

    store.setPackOn('en-after-dark', false)
    expect(adultIds()).toEqual([]) // Setup then shows no 18+ group
    expect(store.packsOn.length).toBeGreaterThan(0) // the other packs are untouched
    setActivePinia(createPinia()) // like a reload
    expect(useSettingsStore().adultPacksOn).toEqual([])

    useSettingsStore().setPackOn('en-after-dark', true)
    expect(useSettingsStore().adultPacksOn.map((pack) => pack.id)).toEqual(['en-after-dark'])
  })

  it("follows the phone's language on the very first start only", () => {
    const store = useSettingsStore()
    store.followPhoneLanguage(['it-IT', 'en-US'])
    expect(store.settings.uiLocale).toBe('it')
    expect(locale.value).toBe('it')

    setActivePinia(createPinia()) // like a reload: the settings are saved now
    const reloaded = useSettingsStore()
    reloaded.setUiLocale('en')
    reloaded.followPhoneLanguage(['it-IT'])
    expect(reloaded.settings.uiLocale).toBe('en')
  })

  it('offers the packs of the language, and only those when it has some (TECHNICAL §6)', () => {
    const store = useSettingsStore()
    store.setUiLocale('it')
    expect(store.packsOn.map((pack) => pack.id)).toContain('it-movies')
    expect(store.packsOn.every((pack) => pack.language === 'it')).toBe(true)
    expect(store.adultPacksOn.every((pack) => pack.language === 'it')).toBe(true)
  })

  it('hides secret packs until they are unlocked, then offers them for good', () => {
    const store = useSettingsStore()
    const offers = (id: string) =>
      useSettingsStore().languagePacks.some((pack) => pack.id === id) &&
      useSettingsStore().packsOn.some((pack) => pack.id === id)
    store.setUiLocale('it')
    // Played with it before it became secret: hidden all the same.
    store.rememberSetup({ packIds: ['it-mangoh'], cardCount: 20, teams: store.settings.teams })
    expect(offers('it-mangoh')).toBe(false)

    store.setUiLocale('en') // unlocking in one language unlocks every language
    store.unlockSecretPacks()
    store.setUiLocale('it')
    expect(offers('it-mangoh')).toBe(true)

    setActivePinia(createPinia()) // like a reload
    expect(offers('it-mangoh')).toBe(true)
  })

  it('remembers the setup of a game, but never adult packs', () => {
    const store = useSettingsStore()
    store.rememberSetup({
      packIds: ['en-movies', adultPack.id],
      cardCount: 50,
      teams: [{ ...teams[0] }, { ...teams[1] }],
    })
    expect(store.settings).toMatchObject({
      lastPackIds: ['en-movies'],
      cardCount: 50,
      teams: [teams[0], teams[1]],
    })
  })
})
