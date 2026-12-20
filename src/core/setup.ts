// Setup rules (GAMEPLAY §3, §9): which packs are switched on and can be chosen, card counts, team
// names and sizes, and whether Start is allowed. Used by Setup, Practice and the settings store.
import {
  CARD_COUNT_STEP,
  MAX_CARD_COUNT,
  MAX_PLAYERS_PER_TEAM,
  MIN_CARD_COUNT,
  MIN_CARDS_TO_START,
  MIN_PLAYERS_PER_TEAM,
  RECOMMENDED_MAX_PLAYERS,
  TEAM_NAME_MAX_LENGTH,
} from '../config/game.config.ts'
import { normalizeText } from './deck.ts'
import type { GameSetup, PackInfo, Team } from './types.ts'

/** Why Start isn't allowed. Each has its own message in Setup. */
export type SetupProblem = 'noPacks' | 'notEnoughCards' | 'cardCountTooHigh' | 'sameTeamNames'

/** A card count the slider can show: from the minimum to the maximum, on a step. */
export function isValidCardCount(count: unknown): count is number {
  return (
    typeof count === 'number' &&
    Number.isInteger(count) &&
    count >= MIN_CARD_COUNT &&
    count <= MAX_CARD_COUNT &&
    (count - MIN_CARD_COUNT) % CARD_COUNT_STEP === 0
  )
}

/**
 * The slider's end for packs with `poolSize` different cards: the largest step they can fill
 * (43 cards → 40), at most the maximum. Never below the minimum: with fewer cards than that, the
 * slider can't move and Start is refused. A larger choice is lowered to it, not forgotten.
 */
export function maxCardCount(poolSize: number): number {
  const fillable = Math.min(poolSize, MAX_CARD_COUNT) - MIN_CARD_COUNT
  if (fillable <= 0) return MIN_CARD_COUNT
  return MIN_CARD_COUNT + Math.floor(fillable / CARD_COUNT_STEP) * CARD_COUNT_STEP
}

/** A copy of both teams, so two places never share (and change) the same team objects. */
export function copyTeams(teams: readonly [Team, Team]): [Team, Team] {
  return [{ ...teams[0] }, { ...teams[1] }]
}

/** A team name as it will be used: trimmed, cut to the maximum length, empty → the default. */
export function cleanTeamName(name: string, fallback: string): string {
  return name.trim().slice(0, TEAM_NAME_MAX_LENGTH).trim() || fallback
}

export function isValidPlayerCount(count: unknown): count is number {
  return (
    typeof count === 'number' &&
    Number.isInteger(count) &&
    count >= MIN_PLAYERS_PER_TEAM &&
    count <= MAX_PLAYERS_PER_TEAM
  )
}

/** Names count as the same when they only differ in upper/lower case, accents or spaces. */
export function sameTeamNames(a: string, b: string): boolean {
  return normalizeText(a) === normalizeText(b)
}

/** True above the recommended number of players in total: Setup shows a soft hint. */
export function tooManyPlayers(teams: readonly Team[]): boolean {
  const total = teams.reduce((sum, team) => sum + team.playerCount, 0)
  return total > RECOMMENDED_MAX_PLAYERS
}

/**
 * The packs selected when Setup opens: the last used ones that are still offered, else every
 * offered pack. Adult packs are never pre-selected (GAMEPLAY §3.1).
 */
export function defaultPackIds(
  lastPackIds: readonly string[],
  offered: readonly PackInfo[],
): string[] {
  const choosable = offered.filter((pack) => !pack.adult)
  const remembered = choosable.filter((pack) => lastPackIds.includes(pack.id))
  return (remembered.length > 0 ? remembered : choosable).map((pack) => pack.id)
}

/**
 * The non-adult packs switched on in Settings (GAMEPLAY §9): those not switched off. If every one
 * is off (only possible with old saved settings), all of them, so a game can always start.
 * Adult packs are never in this list: they have their own (switchedOnAdultPacks).
 */
export function switchedOnPacks(
  packs: readonly PackInfo[],
  switchedOffIds: readonly string[],
): PackInfo[] {
  const choosable = packs.filter((pack) => !pack.adult)
  const on = choosable.filter((pack) => !switchedOffIds.includes(pack.id))
  return on.length > 0 ? on : choosable
}

/**
 * The adult packs switched on in Settings: the ones Setup's 18+ group offers (GAMEPLAY §3.1).
 * Unlike the other packs, all of them may be off: Setup then shows no 18+ group.
 */
export function switchedOnAdultPacks(
  packs: readonly PackInfo[],
  switchedOffIds: readonly string[],
): PackInfo[] {
  return packs.filter((pack) => pack.adult && !switchedOffIds.includes(pack.id))
}

/**
 * The switched-off list after switching one pack on or off. Switching off the last non-adult pack
 * that is on is refused (the list comes back unchanged): at least one stays on. Adult packs can
 * all be off.
 */
export function switchPack(
  packs: readonly PackInfo[],
  switchedOffIds: readonly string[],
  packId: string,
  on: boolean,
): string[] {
  if (on) return switchedOffIds.filter((id) => id !== packId)
  const target = packs.find((pack) => pack.id === packId)
  const stillOn = switchedOnPacks(packs, switchedOffIds).filter((pack) => pack.id !== packId)
  const isLastOn = target !== undefined && !target.adult && stillOn.length === 0
  if (target === undefined || isLastOn || switchedOffIds.includes(packId)) {
    return [...switchedOffIds]
  }
  return [...switchedOffIds, packId]
}

/**
 * The first reason the game can't start, or null if it can. Team names must already be cleaned
 * (cleanTeamName); `poolSize` is the number of different cards in the chosen packs.
 */
export function setupProblem(setup: GameSetup, poolSize: number): SetupProblem | null {
  if (setup.packIds.length === 0) return 'noPacks'
  if (poolSize < MIN_CARDS_TO_START) return 'notEnoughCards'
  if (setup.cardCount > poolSize) return 'cardCountTooHigh'
  if (sameTeamNames(setup.teams[0].name, setup.teams[1].name)) return 'sameTeamNames'
  return null
}
