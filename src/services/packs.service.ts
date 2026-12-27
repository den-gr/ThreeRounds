// Card packs (TECHNICAL §6.3). The pack list (names, card counts) is ready at once, from the index
// built by vite-plugins/packIndex.plugin.ts; a pack's cards are downloaded only when it's used.
import packIndex from 'virtual:pack-index'
import { DEFAULT_LOCALE } from '@/config/locales.config'
import type { CardPack, PackInfo } from '@/core/types'
import { validatePack } from '@/core/validation'

// Not "eager": Vite makes one small file per pack and downloads it on the first load() call.
const packLoaders = import.meta.glob<unknown>('/src/packs/*/*.json', { import: 'default' })

/** Packs already loaded (or loading), so each pack file is downloaded once. */
const loadedPacks = new Map<string, Promise<CardPack | null>>()

/** Every valid pack, without cards. */
export function listPacks(): readonly PackInfo[] {
  return packIndex
}

export function findPack(id: string): PackInfo | undefined {
  return packIndex.find((pack) => pack.id === id)
}

/**
 * The packs to offer for a UI language: its own packs, or the English ones if it has none.
 * For now the card language always follows the UI language (GAMEPLAY §3). Secret packs are left
 * out, as if they didn't exist, unless secret mode is on (GAMEPLAY §3.2).
 */
export function packsForLanguage(language: string, secretUnlocked: boolean): PackInfo[] {
  const visible = packIndex.filter((pack) => secretUnlocked || !pack.secret)
  const own = visible.filter((pack) => pack.language === language)
  return own.length > 0 ? own : visible.filter((pack) => pack.language === DEFAULT_LOCALE)
}

async function fetchPack(info: PackInfo): Promise<CardPack | null> {
  const load = packLoaders[info.path]
  if (!load) return null
  let data: unknown
  try {
    data = await load()
  } catch {
    loadedPacks.delete(info.id) // e.g. offline before the app was cached: allow a retry
    return null
  }
  const { pack, errors } = validatePack(data, info.path)
  // The build already skipped invalid packs, so this only happens if a file changed since.
  if (!pack) console.warn(`Skipped card pack: ${errors.join('; ')}`)
  return pack
}

/** The full pack with its cards, or null if it doesn't exist or is invalid. */
export function loadPack(id: string): Promise<CardPack | null> {
  const info = findPack(id)
  if (!info) return Promise.resolve(null)
  let loading = loadedPacks.get(id)
  if (!loading) {
    loading = fetchPack(info)
    loadedPacks.set(id, loading)
  }
  return loading
}

/** Several packs with their cards, in the given order; missing or invalid ones are left out. */
export async function loadPacks(ids: readonly string[]): Promise<CardPack[]> {
  const packs = await Promise.all(ids.map(loadPack))
  return packs.filter((pack): pack is CardPack => pack !== null)
}
