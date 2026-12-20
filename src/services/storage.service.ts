// Safe access to localStorage (TECHNICAL §7.1). Never throws: unreadable data counts as missing,
// and a saved game written by a different app version is deleted, not loaded. Also tells when
// another copy of the app changed what is saved.
import { APP_VERSION } from '@/config/app.config'
import { STORAGE_KEYS } from '@/config/storage.config'

/** What loadSavedGame found. The data is still unchecked: the store validates its shape. */
export type SavedGameResult =
  { status: 'none' } | { status: 'outdated' } | { status: 'ok'; data: unknown }

/**
 * Each saved item's text as this copy of the app last read or wrote it (null: nothing saved).
 * Another copy (a second tab, or an older page the Back button brought back) may change it.
 */
const lastSeen = new Map<string, string | null>()

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    lastSeen.set(key, raw)
    return raw === null ? undefined : JSON.parse(raw)
  } catch {
    return undefined // blocked storage or broken JSON: same as nothing saved
  }
}

function write(key: string, value: unknown): void {
  try {
    const text = JSON.stringify(value)
    localStorage.setItem(key, text)
    lastSeen.set(key, text)
  } catch {
    // Storage full or blocked (e.g. some private modes): the game goes on, just unsaved.
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key)
    lastSeen.set(key, null)
  } catch {
    // Nothing to do: if storage is blocked, there is nothing saved either.
  }
}

/**
 * True when something saved is no longer what this copy of the app last read or wrote: another
 * copy changed it meanwhile, so this copy is out of date (TECHNICAL §7.1).
 */
export function savedDataChangedElsewhere(): boolean {
  try {
    return [...lastSeen].some(([key, text]) => localStorage.getItem(key) !== text)
  } catch {
    return false // blocked storage: nothing is saved, so nothing can have changed
  }
}

export function loadSavedGame(): SavedGameResult {
  const saved = read(STORAGE_KEYS.game)
  if (saved === undefined) return { status: 'none' }
  if (typeof saved !== 'object' || saved === null || !('appVersion' in saved)) {
    remove(STORAGE_KEYS.game)
    return { status: 'none' }
  }
  if (saved.appVersion !== APP_VERSION) {
    remove(STORAGE_KEYS.game)
    return { status: 'outdated' }
  }
  return { status: 'ok', data: 'data' in saved ? saved.data : undefined }
}

/** Saves the game together with this build's version. */
export function saveGame(data: unknown): void {
  write(STORAGE_KEYS.game, { appVersion: APP_VERSION, data })
}

export function clearSavedGame(): void {
  remove(STORAGE_KEYS.game)
}

/** The saved settings, unchecked (the settings store checks each field), or undefined. */
export function loadSettings(): unknown {
  return read(STORAGE_KEYS.settings)
}

export function saveSettings(settings: unknown): void {
  write(STORAGE_KEYS.settings, settings)
}
