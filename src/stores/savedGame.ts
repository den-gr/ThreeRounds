// The saved game of the game store (TECHNICAL §7): what is saved, how it is checked and restored
// at app start, and the copy of the Setup choices kept with it. Used only by game.store.ts.
import { pauseTurn } from '@/core/engine'
import { copyTeams } from '@/core/setup'
import type { GameSetup, GameState } from '@/core/types'
import { isGameSetup, isGameState, isRecord } from '@/core/validation'
import { clearSavedGame, loadSavedGame } from '@/services/storage.service'

/** What is saved: the game plus the setup it came from (needed for Play again). */
export interface SavedGame {
  setup: GameSetup
  game: GameState
}

function isSavedGame(value: unknown): value is SavedGame {
  return isRecord(value) && isGameSetup(value.setup) && isGameState(value.game)
}

/**
 * Reads the saved game at app start. A turn that was running when the page closed is paused now
 * (or sent back to Ready if it was in the 3-2-1), so its remaining time is kept (TECHNICAL §7.2).
 * `outdated` is true when a save of another app version was just deleted (TECHNICAL §7.1).
 */
export function restoreSavedGame(now: number): { saved: SavedGame | null; outdated: boolean } {
  const result = loadSavedGame()
  if (result.status === 'outdated') return { saved: null, outdated: true }
  if (result.status === 'none') return { saved: null, outdated: false }
  if (!isSavedGame(result.data)) {
    clearSavedGame() // corrupted: treat as no saved game
    return { saved: null, outdated: false }
  }
  const { setup, game } = result.data
  return { saved: { setup, game: pauseTurn(game, now) }, outdated: false }
}

/** A plain copy, so the store never shares objects with a screen's form. */
export function copySetup(setup: GameSetup): GameSetup {
  return { packIds: [...setup.packIds], cardCount: setup.cardCount, teams: copyTeams(setup.teams) }
}
