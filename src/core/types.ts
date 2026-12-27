// Shapes of all game data. Only plain serializable objects (no classes, no Dates, times in ms),
// so a GameState can be saved to localStorage and restored as-is (TECHNICAL §7.1).

/** A random source: returns a number from 0 (included) up to 1 (excluded), like Math.random. */
export type Rng = () => number

/** One card as written in a pack file (TECHNICAL §6.2). */
export interface PackCard {
  id: string
  text: string
}

/** One pack file: `src/packs/<language>/<slug>.json`. */
export interface CardPack {
  /** `<language>-<slug>`, unique across all packs. */
  id: string
  language: string
  name: string
  description: string
  version: number
  /** +18 content (GAMEPLAY §3.1). Missing means false. */
  adult?: boolean
  /** Hidden until secret mode is on (GAMEPLAY §3.2). Missing means false. */
  secret?: boolean
  cards: PackCard[]
}

/**
 * A pack without its cards: what Setup shows before any cards are loaded (TECHNICAL §6.3).
 * Built at build time from the pack files.
 */
export interface PackInfo {
  id: string
  language: string
  name: string
  description: string
  version: number
  adult: boolean
  secret: boolean
  cardCount: number
  /** The pack file, e.g. `/src/packs/en/movies.json`; used to load its cards when needed. */
  path: string
}

/** A card in a game. Text and pack name are copied in, so a saved game survives pack edits. */
export interface Card {
  /** `<packId>/<cardId>`, unique across all packs. */
  id: string
  text: string
  packName: string
}

/** Index of a team in `GameState.teams`: 0 is Team A, 1 is Team B. */
export type TeamIndex = 0 | 1

export interface Team {
  name: string
  playerCount: number
}

/** Tunable rules, taken from game.config.ts when a game starts and saved with it. */
export interface GameRules {
  turnDurationMs: number
  countdownMs: number
  roundCount: number
  /** How long the last Guessed or Skip can be undone. */
  undoWindowMs: number
}

/** What the players chose in Setup. Kept with the game, so Play again can repeat it (GAMEPLAY §7). */
export interface GameSetup {
  packIds: string[]
  cardCount: number
  teams: [Team, Team]
}

/** What createGame needs: the setup choices plus the rules. */
export interface GameSettings {
  teams: [Team, Team]
  cardCount: number
  rules: GameRules
}

/** Phases of a game. Home and Setup are app screens, not game phases (TECHNICAL §5). */
export type GamePhase =
  'turnReady' | 'turnPlay' | 'turnPaused' | 'turnSummary' | 'roundEnd' | 'gameEnd'

export type TurnAction = 'guessed' | 'skipped'

/** One swipe or button tap during a turn (GAMEPLAY §5.2). */
export interface TurnLogEntry {
  cardId: string
  action: TurnAction
  /** Time of the action, ms. */
  at: number
  team: TeamIndex
  playerNumber: number
}

/** The turn being played, paused or reviewed. */
export interface TurnState {
  team: TeamIndex
  /** 1-based number of the player who describes. */
  playerNumber: number
  /** Full length of this turn (from the rules when the turn started). */
  durationMs: number
  /** When the 3-2-1 countdown ends and the timer starts. */
  countdownEndsAt: number
  /** When the timer reaches 0. Not up to date while paused: see remainingMs. */
  endsAt: number
  /** Only while paused: the time that was left at the pause. */
  remainingMs: number | null
  log: TurnLogEntry[]
  /**
   * The last action of the log can still be undone (core/undo.ts). Set by Guessed and Skip,
   * cleared by Undo: only the last action can be taken back, and only once.
   */
  undoable: boolean
  /** Guessed cards unticked in the review; they go back to the deck on Confirm. */
  untickedCardIds: string[]
  /**
   * The card on screen when time ran out; null until then, and when the deck ran out first. The
   * review offers it unticked: the team may have guessed it just before 0 (GAMEPLAY §5.1).
   */
  timeUpCard: TimeUpCard | null
}

/** The card on screen at 0, and whether the review counts it as guessed. */
export interface TimeUpCard {
  id: string
  counted: boolean
}

/** A card in the review list (GAMEPLAY §5.1): guessed this turn, and still counted or unticked. */
export interface ReviewCard {
  id: string
  text: string
  counted: boolean
}

/** A turn after its review was confirmed. Scores and future statistics are computed from these. */
export interface ConfirmedTurn {
  round: number
  team: TeamIndex
  playerNumber: number
  log: TurnLogEntry[]
  solvedCardIds: string[]
}

export interface GameState {
  rules: GameRules
  teams: [Team, Team]
  /** All cards of this game; the same cards are played in every round. */
  cards: Card[]
  /** 1-based round number. */
  round: number
  phase: GamePhase
  /** Ids of the cards not yet solved in this round. deck[0] is the card on screen. */
  deck: string[]
  /** The team that plays the next turn (or the current one). */
  currentTeam: TeamIndex
  /** For each team, the player number who describes at that team's next turn. */
  nextPlayer: [number, number]
  /** Announced on the first Ready screen ("Team B starts!"). */
  startingTeam: TeamIndex
  turn: TurnState | null
  history: ConfirmedTurn[]
}
