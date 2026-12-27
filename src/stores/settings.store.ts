// Pinia store for settings and the last setup choices (TECHNICAL §7.1): language (the phone's on
// the first start), sound, the packs switched on, secret mode, hint flags. Saved forever; on load every field is
// checked and a missing or invalid one falls back to its default.
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { DEFAULT_CARD_COUNT, DEFAULT_PLAYERS_PER_TEAM } from '@/config/game.config'
import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from '@/config/locales.config'
import {
  cleanTeamName,
  copyTeams,
  isValidCardCount,
  isValidPlayerCount,
  switchedOnAdultPacks,
  switchedOnPacks,
  switchPack,
} from '@/core/setup'
import type { GameSetup, Team } from '@/core/types'
import { isRecord } from '@/core/validation'
import { locale, matchLocale, setLocale, t } from '@/i18n'
import { setSoundEnabled } from '@/services/feedback.service'
import { setPageLanguage } from '@/services/language.service'
import { findPack, packsForLanguage } from '@/services/packs.service'
import { loadSettings, saveSettings } from '@/services/storage.service'

export interface AppSettings {
  uiLocale: Locale
  /** Packs chosen in the last Setup, never adult ones (GAMEPLAY §3.1). Empty: not chosen yet. */
  lastPackIds: string[]
  cardCount: number
  /** Last team names and sizes. */
  teams: [Team, Team]
  soundOn: boolean
  /**
   * Packs switched off in Settings: Setup and Practice don't offer them, and Setup's 18+ group
   * leaves out the 18+ ones (GAMEPLAY §9). The ones switched off are stored, not the ones on, so
   * a pack added later starts switched on. Not "last used": an 18+ pack is still never chosen
   * without the age confirmation.
   */
  packsOff: string[]
  /** Secret mode: the secret packs of every language are offered too (GAMEPLAY §3.2). */
  secretUnlocked: boolean
  /** "New here? Start with the Tutorial" on Home, until the first tap on a Home button. */
  firstLaunchHintSeen: boolean
  /** "Sound off? Check your phone's silent mode" on the Ready screen, shown once (STYLE §7). */
  silentHintSeen: boolean
}

export function defaultSettings(): AppSettings {
  return {
    uiLocale: DEFAULT_LOCALE,
    lastPackIds: [],
    cardCount: DEFAULT_CARD_COUNT,
    teams: [
      { name: t('teams.defaultNameA'), playerCount: DEFAULT_PLAYERS_PER_TEAM },
      { name: t('teams.defaultNameB'), playerCount: DEFAULT_PLAYERS_PER_TEAM },
    ],
    soundOn: true,
    packsOff: [],
    secretUnlocked: false,
    firstLaunchHintSeen: false,
    silentHintSeen: false,
  }
}

/** Only ids of packs that exist (any pack, adult ones too). */
function existingPackIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return []
  return ids.filter((id): id is string => typeof id === 'string' && findPack(id) !== undefined)
}

/** Only ids of existing, non-adult packs: adult packs are never remembered (GAMEPLAY §3.1). */
function nonAdultPackIds(ids: unknown): string[] {
  return existingPackIds(ids).filter((id) => findPack(id)?.adult === false)
}

function cleanTeam(value: unknown, fallback: Team): Team {
  if (!isRecord(value)) return fallback
  const name = typeof value.name === 'string' ? value.name : ''
  return {
    name: cleanTeamName(name, fallback.name),
    playerCount: isValidPlayerCount(value.playerCount) ? value.playerCount : fallback.playerCount,
  }
}

/** Settings from saved data of any shape: each field is kept only if it is valid. */
export function sanitizeSettings(raw: unknown): AppSettings {
  const defaults = defaultSettings()
  if (!isRecord(raw)) return defaults
  const bool = (value: unknown, fallback: boolean) =>
    typeof value === 'boolean' ? value : fallback
  const teams = Array.isArray(raw.teams) ? raw.teams : []
  return {
    uiLocale: isSupportedLocale(raw.uiLocale) ? raw.uiLocale : defaults.uiLocale,
    lastPackIds: nonAdultPackIds(raw.lastPackIds),
    cardCount: isValidCardCount(raw.cardCount) ? raw.cardCount : defaults.cardCount,
    teams: [cleanTeam(teams[0], defaults.teams[0]), cleanTeam(teams[1], defaults.teams[1])],
    soundOn: bool(raw.soundOn, defaults.soundOn),
    packsOff: existingPackIds(raw.packsOff),
    secretUnlocked: bool(raw.secretUnlocked, defaults.secretUnlocked),
    firstLaunchHintSeen: bool(raw.firstLaunchHintSeen, defaults.firstLaunchHintSeen),
    silentHintSeen: bool(raw.silentHintSeen, defaults.silentHintSeen),
  }
}

export const useSettingsStore = defineStore('settings', () => {
  // State. Components read it; only the actions below change it.
  const saved = loadSettings()
  /** Nothing saved yet: the app's very first start on this phone. */
  const firstStart = saved === undefined
  const settings = ref<AppSettings>(sanitizeSettings(saved))
  applyLocale(settings.value.uiLocale)
  setSoundEnabled(settings.value.soundOn)

  // Save every change right away ('sync'), so nothing is lost if the page closes.
  watch(settings, (value) => saveSettings(value), { deep: true, flush: 'sync' })

  function update(changes: Partial<AppSettings>): void {
    settings.value = { ...settings.value, ...changes }
  }

  function applyLocale(code: Locale): void {
    setLocale(code)
    setPageLanguage(code)
  }

  function setUiLocale(code: Locale): void {
    update({ uiLocale: code })
    applyLocale(code)
  }

  /**
   * On the very first start the UI language follows the phone's, if the app has it (TECHNICAL
   * §6). Later starts keep the saved one, which the players can change in Settings.
   */
  function followPhoneLanguage(phoneLanguages: readonly string[]): void {
    if (firstStart) setUiLocale(matchLocale(phoneLanguages))
  }

  function setSoundOn(on: boolean): void {
    update({ soundOn: on })
    setSoundEnabled(on)
  }

  /** Remembers the choices of a game that starts, for the next Setup (adult packs left out). */
  function rememberSetup(setup: GameSetup): void {
    update({
      lastPackIds: nonAdultPackIds(setup.packIds),
      cardCount: setup.cardCount,
      teams: copyTeams(setup.teams),
    })
  }

  /**
   * The packs of the card language, for Settings, Setup and Practice (TECHNICAL §6). The only
   * list they read, so a secret pack left out here is hidden everywhere.
   */
  const languagePacks = computed(() =>
    packsForLanguage(locale.value, settings.value.secretUnlocked),
  )
  /** The card language's packs switched on in Settings, never adult ones (GAMEPLAY §9). */
  const packsOn = computed(() => switchedOnPacks(languagePacks.value, settings.value.packsOff))
  /** The card language's 18+ packs switched on: the ones Setup's 18+ group offers (§3.1). */
  const adultPacksOn = computed(() =>
    switchedOnAdultPacks(languagePacks.value, settings.value.packsOff),
  )

  /**
   * Switch a pack on or off in Settings. Switching off the last non-adult pack that is on is
   * refused; 18+ packs can all be off.
   */
  function setPackOn(packId: string, on: boolean): void {
    update({ packsOff: switchPack(languagePacks.value, settings.value.packsOff, packId, on) })
  }

  /** Secret mode on, for good (GAMEPLAY §3.2). */
  function unlockSecretPacks(): void {
    update({ secretUnlocked: true })
  }

  function markFirstLaunchHintSeen(): void {
    if (!settings.value.firstLaunchHintSeen) update({ firstLaunchHintSeen: true })
  }

  function markSilentHintSeen(): void {
    update({ silentHintSeen: true })
  }

  return {
    settings,
    languagePacks,
    packsOn,
    adultPacksOn,
    setUiLocale,
    followPhoneLanguage,
    setSoundOn,
    setPackOn,
    rememberSetup,
    unlockSecretPacks,
    markFirstLaunchHintSeen,
    markSilentHintSeen,
  }
})
