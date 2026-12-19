// Tests for services/storage.service.ts: saving, the app version check, and never throwing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_VERSION } from '@/config/app.config'
import { STORAGE_KEYS } from '@/config/storage.config'
import {
  clearSavedGame,
  loadSavedGame,
  loadSettings,
  saveGame,
  saveSettings,
} from '@/services/storage.service'
import { createBrokenStorage, createMemoryStorage } from '../support/memoryStorage'

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage())
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('saved game', () => {
  it('is "none" when nothing was saved', () => {
    expect(loadSavedGame()).toEqual({ status: 'none' })
  })

  it('comes back exactly as saved, tagged with the app version', () => {
    saveGame({ round: 2 })
    expect(loadSavedGame()).toEqual({ status: 'ok', data: { round: 2 } })
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.game) ?? '{}')
    expect(raw.appVersion).toBe(APP_VERSION)
  })

  it('is deleted and reported "outdated" when saved by a different app version', () => {
    const old = { appVersion: `${APP_VERSION}-old`, data: { round: 2 } }
    localStorage.setItem(STORAGE_KEYS.game, JSON.stringify(old))
    expect(loadSavedGame()).toEqual({ status: 'outdated' })
    expect(localStorage.getItem(STORAGE_KEYS.game)).toBeNull()
  })

  it('counts corrupted data as "none" and deletes it', () => {
    localStorage.setItem(STORAGE_KEYS.game, '{not json')
    expect(loadSavedGame()).toEqual({ status: 'none' })

    localStorage.setItem(STORAGE_KEYS.game, JSON.stringify({ round: 2 })) // no version
    expect(loadSavedGame()).toEqual({ status: 'none' })
    expect(localStorage.getItem(STORAGE_KEYS.game)).toBeNull()
  })

  it('can be cleared', () => {
    saveGame({ round: 1 })
    clearSavedGame()
    expect(loadSavedGame()).toEqual({ status: 'none' })
  })
})

describe('settings', () => {
  it('come back as saved, with no version check', () => {
    saveSettings({ soundOn: false })
    expect(loadSettings()).toEqual({ soundOn: false })
  })
})

describe('blocked storage', () => {
  it('never throws: saving does nothing and loading finds nothing', () => {
    vi.stubGlobal('localStorage', createBrokenStorage())
    expect(() => saveGame({ round: 1 })).not.toThrow()
    expect(() => clearSavedGame()).not.toThrow()
    expect(loadSavedGame()).toEqual({ status: 'none' })
    expect(loadSettings()).toBeUndefined()
  })
})
