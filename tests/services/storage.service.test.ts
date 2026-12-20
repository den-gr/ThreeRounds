// Tests for services/storage.service.ts: saving, the app version check, never throwing, and
// noticing what another copy of the app (another tab, an older page) changed.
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

describe('changes made by another copy of the app (TECHNICAL §7.1)', () => {
  /** A fresh copy of the service, like a newly opened page has. Two calls = two copies. */
  async function openCopy() {
    vi.resetModules()
    return import('@/services/storage.service')
  }

  it('sees no change when only this copy reads and writes', async () => {
    const copy = await openCopy()
    expect(copy.savedDataChangedElsewhere()).toBe(false)
    copy.loadSavedGame()
    copy.loadSettings()
    copy.saveGame({ round: 1 })
    copy.saveSettings({ soundOn: true })
    expect(copy.savedDataChangedElsewhere()).toBe(false)
    copy.clearSavedGame()
    expect(copy.savedDataChangedElsewhere()).toBe(false)
  })

  it('notices a game saved by another copy (the bug: an old page showed no Continue)', async () => {
    const oldPage = await openCopy()
    oldPage.loadSavedGame() // opened when no game was saved yet
    const gamePage = await openCopy()
    gamePage.saveGame({ round: 3 })
    expect(oldPage.savedDataChangedElsewhere()).toBe(true)
    expect(gamePage.savedDataChangedElsewhere()).toBe(false)
  })

  it('notices a game changed or deleted by another copy, and changed settings', async () => {
    const first = await openCopy()
    first.saveGame({ round: 1 })
    const second = await openCopy()
    second.saveGame({ round: 2 })
    expect(first.savedDataChangedElsewhere()).toBe(true)

    first.saveGame({ round: 2 })
    expect(first.savedDataChangedElsewhere()).toBe(false)
    second.clearSavedGame()
    expect(first.savedDataChangedElsewhere()).toBe(true)

    first.clearSavedGame()
    first.saveSettings({ soundOn: true })
    second.saveSettings({ soundOn: false })
    expect(first.savedDataChangedElsewhere()).toBe(true)
  })

  it('never throws on blocked storage, and sees no change there', async () => {
    const copy = await openCopy()
    copy.saveGame({ round: 1 })
    vi.stubGlobal('localStorage', createBrokenStorage())
    expect(copy.savedDataChangedElsewhere()).toBe(false)
  })
})
