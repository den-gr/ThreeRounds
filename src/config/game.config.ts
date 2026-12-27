// Every tunable game number (GAMEPLAY §3, §4; TECHNICAL §6.2). Change values here, never in code.
import type { GameRules } from '../core/types.ts'

/** Length of a normal turn. */
export const TURN_DURATION_MS = 30_000
/** The 3-2-1 countdown before the timer starts. */
export const COUNTDOWN_MS = 3_000
export const ROUND_COUNT = 3
/**
 * How long after a Guessed or Skip the Undo button stays, to take that one action back
 * (GAMEPLAY §4.3). Also used by Practice.
 */
export const UNDO_WINDOW_MS = 3_000

/** The rules passed into every new game (and saved with it). */
export const GAME_RULES: GameRules = {
  turnDurationMs: TURN_DURATION_MS,
  countdownMs: COUNTDOWN_MS,
  roundCount: ROUND_COUNT,
  undoWindowMs: UNDO_WINDOW_MS,
}

/**
 * Number of cards per game, chosen with a slider (GAMEPLAY §3): from the minimum to the maximum,
 * in steps. The default must be one of the slider's values.
 */
export const MIN_CARD_COUNT = 20
export const MAX_CARD_COUNT = 50
export const CARD_COUNT_STEP = 5
export const DEFAULT_CARD_COUNT = 40
/** The chosen packs need at least this many different cards for a game. */
export const MIN_CARDS_TO_START = MIN_CARD_COUNT

/** Always two teams (GAMEPLAY §2); the types hold them as a pair, this is for texts and sums. */
export const TEAM_COUNT = 2
export const MIN_PLAYERS_PER_TEAM = 2
export const MAX_PLAYERS_PER_TEAM = 8
export const DEFAULT_PLAYERS_PER_TEAM = 2
/** Above this many players in total, Setup shows "Recommended up to 12 players" (GAMEPLAY §3). */
export const RECOMMENDED_MAX_PLAYERS = 12

export const TEAM_NAME_MAX_LENGTH = 16

/** Times are kept in ms; the screens show seconds. */
export const MS_PER_SECOND = 1000
/** How often the turn clock on screen is refreshed. Short, so the 3-2-1 and the seconds never lag. */
export const CLOCK_TICK_MS = 100
/** The last seconds of a turn: the timer turns red (and ticks, from M4) (GAMEPLAY §4.3). */
export const FINAL_SECONDS = 5

/** Card text limits for pack files. */
export const CARD_TEXT_MAX_LENGTH = 40
/** The card word shrinks until it fits in this many lines (STYLE §3); it's never cut off. */
export const CARD_MAX_LINES = 3
/** Taps on the name on Home that turn secret mode on (GAMEPLAY §3.2). */
export const SECRET_UNLOCK_TAPS = 10
/** The last taps are counted down on screen, from this many left. */
export const SECRET_COUNTDOWN_TAPS = 3

/** v1 needs at least this many cards in each starter pack (TECHNICAL §14.1). */
export const RECOMMENDED_PACK_SIZE = 60
