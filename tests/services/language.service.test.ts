// Tests for services/language.service.ts with a fake browser: the phone's languages and the
// page's language.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { phoneLanguages, setPageLanguage } from '@/services/language.service'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('phoneLanguages', () => {
  it('lists the languages of the phone, most preferred first', () => {
    vi.stubGlobal('navigator', { languages: ['it-IT', 'en-US'], language: 'it-IT' })
    expect(phoneLanguages()).toEqual(['it-IT', 'en-US'])
  })

  it('uses the single language of older browsers, or nothing', () => {
    vi.stubGlobal('navigator', { language: 'it' })
    expect(phoneLanguages()).toEqual(['it'])
    vi.stubGlobal('navigator', {})
    expect(phoneLanguages()).toEqual([])
  })
})

describe('setPageLanguage', () => {
  it('sets the language of the page', () => {
    const page = { documentElement: { lang: 'en' } }
    vi.stubGlobal('document', page)
    setPageLanguage('it')
    expect(page.documentElement.lang).toBe('it')
  })
})
