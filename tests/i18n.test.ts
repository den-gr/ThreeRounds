// Checks the UI texts (TECHNICAL §6.1): every language has every key of English, with the same
// placeholders; t() fills in placeholders and plurals; the phone's language and default team names.
import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES } from '@/config/locales.config'
import {
  dictionaries,
  isDefaultTeamName,
  matchLocale,
  setLocale,
  t,
  type TranslationKey,
} from '@/i18n'
import { en } from '@/i18n/locales/en'

/** Every text in a dictionary, as [key, text] pairs ("ready.cardsLeft.one" for plural forms). */
function texts(node: unknown, prefix = ''): [string, string][] {
  if (typeof node === 'string') return [[prefix, node]]
  if (typeof node !== 'object' || node === null) return [[prefix, '']]
  return Object.entries(node).flatMap(([key, value]) =>
    texts(value, prefix ? `${prefix}.${key}` : key),
  )
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe.each(SUPPORTED_LOCALES)('locale "%s"', (code) => {
  const dictionary = texts(dictionaries[code])

  it('has exactly the keys of English', () => {
    expect(dictionary.map(([key]) => key).sort()).toEqual(
      texts(en)
        .map(([key]) => key)
        .sort(),
    )
  })

  // These two collect the failing keys, so a failure names exactly which texts to fix.
  it('has no empty texts', () => {
    const empty = dictionary.filter(([, text]) => text.trim() === '').map(([key]) => key)
    expect(empty).toEqual([])
  })

  it('uses the same placeholders as English', () => {
    const english = new Map(texts(en))
    const wrong = dictionary
      .filter(([key, text]) => {
        const expected = placeholders(english.get(key) ?? '')
        return placeholders(text).join() !== expected.join()
      })
      .map(([key]) => key)
    expect(wrong).toEqual([])
  })
})

describe('t()', () => {
  it('returns the text of a key', () => {
    expect(t('teams.defaultNameA')).toBe('Team A')
  })

  it('picks the singular or plural form from count and fills in the placeholder', () => {
    expect(t('ready.cardsLeft', { count: 1 })).toBe('1 card left')
    expect(t('ready.cardsLeft', { count: 3 })).toBe('3 cards left')
    expect(t('ready.cardsLeft', { count: 0 })).toBe('0 cards left')
  })

  it('shows the key instead of a blank for an unknown key', () => {
    expect(t('nope.missing' as TranslationKey)).toBe('nope.missing')
  })

  it('speaks the current language, with its own plural rules', () => {
    setLocale('it')
    try {
      expect(t('ready.cardsLeft', { count: 1 })).toBe('Resta 1 carta')
      expect(t('ready.cardsLeft', { count: 0 })).toBe('Restano 0 carte') // 0 is plural in Italian
    } finally {
      setLocale('en')
    }
  })
})

describe('matchLocale', () => {
  it("takes the phone's first supported language, without its region", () => {
    expect(matchLocale(['it-IT', 'en-US'])).toBe('it')
    expect(matchLocale(['uk-UA', 'IT', 'en'])).toBe('it')
    expect(matchLocale(['en-GB', 'it'])).toBe('en')
  })

  it('falls back to English when no language fits or none is known', () => {
    expect(matchLocale(['uk-UA', 'de-DE'])).toBe('en')
    expect(matchLocale([])).toBe('en')
  })
})

describe('isDefaultTeamName', () => {
  it('knows the default names of every language, and nothing else', () => {
    expect(isDefaultTeamName('Team A')).toBe(true)
    expect(isDefaultTeamName('Squadra B')).toBe(true)
    expect(isDefaultTeamName('Cats')).toBe(false)
  })
})
