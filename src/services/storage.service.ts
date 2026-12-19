// Safe access to localStorage (TECHNICAL §7.1). Never throws: unreadable data counts as missing,
// and a saved game written by a different app version is deleted, not loaded.
import { APP_VERSION } from '@/config/app.config'
import { STORAGE_KEYS } from '@/config/storage.config'

/** What loadSavedGame found. The data is still unchecked: the store validates its shape. */
export type SavedGameResult =
  { status: 'none' } | { status: 'outdated' } | { status: 'ok'; data: unknown }

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? undefined : JSON.parse(raw)
  } catch {
    return undefined // blocked storage or broken JSON: same as nothing saved
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked (e.g. some private modes): the game goes on, just unsaved.
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to do: if storage is blocked, there is nothing saved either.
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
