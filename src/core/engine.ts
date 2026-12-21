// The game rules as state transitions (TECHNICAL §5.1): each function takes a state and returns a
// new one, never changing the old. An action that isn't allowed right now returns the same state.
import { drawCards, moveTopToBack } from './deck.ts'
import { randomInt, shuffle } from './random.ts'
import { rotateAfterTurn } from './rotation.ts'
import { solvedCardIds } from './scoring.ts'
import type {
  Card,
  GameSettings,
  GameState,
  Rng,
  TeamIndex,
  TurnAction,
  TurnState,
} from './types.ts'

// ─── Game and turn start ─────────────────────────────────────────────────────

/** A new game: draws the cards at random from the pool and picks a random starting team. */
export function createGame(settings: GameSettings, pool: readonly Card[], rng: Rng): GameState {
  const cards = drawCards(pool, settings.cardCount, rng)
  const startingTeam: TeamIndex = randomInt(2, rng) === 0 ? 0 : 1
  return {
    rules: settings.rules,
    teams: settings.teams,
    cards,
    round: 1,
    phase: 'turnReady',
    deck: cards.map((card) => card.id),
    currentTeam: startingTeam,
    nextPlayer: [1, 1],
    startingTeam,
    turn: null,
    history: [],
  }
}

/** Start pressed: the 3-2-1 countdown begins, and the timer starts right after it. */
export function startTurn(state: GameState, now: number): GameState {
  if (state.phase !== 'turnReady') return state
  const team = state.currentTeam
  const durationMs = state.rules.turnDurationMs
  const countdownEndsAt = now + state.rules.countdownMs
  const turn: TurnState = {
    team,
    playerNumber: state.nextPlayer[team],
    durationMs,
    countdownEndsAt,
    endsAt: countdownEndsAt + durationMs,
    remainingMs: null,
    log: [],
    undoable: false,
    untickedCardIds: [],
    timeUpCard: null,
  }
  return { ...state, phase: 'turnPlay', turn }
}

// ─── During a turn ───────────────────────────────────────────────────────────

/** The turn, if cards can be played right now: after the 3-2-1 and before 0 (GAMEPLAY §4.3). */
export function playableTurn(state: GameState, now: number): TurnState | null {
  const turn = state.turn
  if (state.phase !== 'turnPlay' || !turn) return null
  if (now < turn.countdownEndsAt || now >= turn.endsAt) return null
  return turn
}

function logAction(turn: TurnState, cardId: string, action: TurnAction, now: number): TurnState {
  const entry = { cardId, action, at: now, team: turn.team, playerNumber: turn.playerNumber }
  // The new action can be undone for a moment (core/undo.ts).
  return { ...turn, log: [...turn.log, entry], undoable: true }
}

/**
 * Swipe right / Guessed: the card on screen is solved. An empty deck ends the turn, and any time
 * left is lost (GAMEPLAY §6.2).
 */
export function guess(state: GameState, now: number): GameState {
  const turn = playableTurn(state, now)
  const cardId = state.deck[0]
  if (!turn || cardId === undefined) return state

  const deck = state.deck.slice(1)
  const loggedTurn = logAction(turn, cardId, 'guessed', now)
  return { ...state, deck, turn: loggedTurn, phase: deck.length > 0 ? 'turnPlay' : 'turnSummary' }
}

/** Swipe left / Skip: the card goes to the back of the deck. Does nothing on the last card. */
export function skip(state: GameState, now: number): GameState {
  const turn = playableTurn(state, now)
  const cardId = state.deck[0]
  if (!turn || cardId === undefined || state.deck.length <= 1) return state
  return {
    ...state,
    deck: moveTopToBack(state.deck),
    turn: logAction(turn, cardId, 'skipped', now),
  }
}

/**
 * The timer reached 0: the card on screen goes to the back of the deck, and the review opens. The
 * review offers that card unticked, in case the team guessed it just before 0 (GAMEPLAY §5.1).
 */
export function timeUp(state: GameState, now: number): GameState {
  const turn = state.turn
  if (state.phase !== 'turnPlay' || !turn || now < turn.endsAt) return state
  const cardId = state.deck[0]
  const timeUpCard = cardId === undefined ? null : { id: cardId, counted: false }
  return {
    ...state,
    deck: moveTopToBack(state.deck),
    phase: 'turnSummary',
    turn: { ...turn, timeUpCard },
  }
}

/**
 * The page went to background or reloads (TECHNICAL §7.2). During the 3-2-1 the turn hasn't
 * started, so the game goes back to Ready. Otherwise the remaining time is saved.
 */
export function pauseTurn(state: GameState, now: number): GameState {
  const turn = state.turn
  if (state.phase !== 'turnPlay' || !turn) return state
  if (now < turn.countdownEndsAt) return { ...state, phase: 'turnReady', turn: null }

  const remainingMs = turn.endsAt - now
  if (remainingMs <= 0) return timeUp(state, now)
  return { ...state, phase: 'turnPaused', turn: { ...turn, remainingMs } }
}

/** Continue on the Paused screen: the timer restarts from the saved remaining time. */
export function resumeTurn(state: GameState, now: number): GameState {
  const turn = state.turn
  if (state.phase !== 'turnPaused' || !turn || turn.remainingMs === null) return state
  return {
    ...state,
    phase: 'turnPlay',
    turn: { ...turn, countdownEndsAt: now, endsAt: now + turn.remainingMs, remainingMs: null },
  }
}

/**
 * Time left on the timer, for display. While paused: the saved time. During the 3-2-1: the full
 * duration (endsAt is further away than that). Never below 0.
 */
export function timeLeftMs(turn: TurnState, now: number): number {
  if (turn.remainingMs !== null) return turn.remainingMs
  return Math.min(turn.durationMs, Math.max(0, turn.endsAt - now))
}

/** The card on screen (top of the deck), if any. */
export function currentCard(state: GameState): Card | undefined {
  return state.cards.find((card) => card.id === state.deck[0])
}

// ─── Review and end of round ─────────────────────────────────────────────────

/**
 * Review: untick a guessed card (it will return to the deck), or tick it again. The card on screen
 * at 0 works the other way round: it starts unticked, and ticked it counts as guessed.
 */
export function toggleReviewCard(state: GameState, cardId: string): GameState {
  const turn = state.turn
  if (state.phase !== 'turnSummary' || !turn) return state
  const late = turn.timeUpCard
  if (late?.id === cardId) {
    return { ...state, turn: { ...turn, timeUpCard: { ...late, counted: !late.counted } } }
  }
  const wasGuessed = turn.log.some((e) => e.cardId === cardId && e.action === 'guessed')
  if (!wasGuessed) return state

  const unticked = turn.untickedCardIds.includes(cardId)
    ? turn.untickedCardIds.filter((id) => id !== cardId)
    : [...turn.untickedCardIds, cardId]
  return { ...state, turn: { ...turn, untickedCardIds: unticked } }
}

/**
 * Confirm the review: points become final, unticked cards return to the deck (reshuffled), and
 * only now is the round checked for its end (GAMEPLAY §5.2).
 */
export function confirmReview(state: GameState, rng: Rng): GameState {
  const turn = state.turn
  if (state.phase !== 'turnSummary' || !turn) return state

  // A counted card from 0 leaves the deck; unticked guessed cards come back into it.
  const kept = turn.timeUpCard?.counted
    ? state.deck.filter((id) => id !== turn.timeUpCard?.id)
    : state.deck
  const returned = turn.untickedCardIds
  const deck = returned.length > 0 ? shuffle([...kept, ...returned], rng) : kept
  const confirmed = {
    round: state.round,
    team: turn.team,
    playerNumber: turn.playerNumber,
    log: turn.log,
    solvedCardIds: solvedCardIds(turn),
  }
  // The rotation moves on after every turn, also across rounds (GAMEPLAY §4.2).
  const next = {
    ...state,
    ...rotateAfterTurn(state, state.teams),
    deck,
    turn: null,
    history: [...state.history, confirmed],
  }

  if (deck.length > 0) return { ...next, phase: 'turnReady' }
  if (state.round >= state.rules.roundCount) return { ...next, phase: 'gameEnd' }
  return { ...next, phase: 'roundEnd' }
}

/** Next on the Round end screen: all cards go back into the deck, reshuffled. */
export function startNextRound(state: GameState, rng: Rng): GameState {
  if (state.phase !== 'roundEnd') return state
  const deck = shuffle(
    state.cards.map((card) => card.id),
    rng,
  )
  return { ...state, round: state.round + 1, deck, phase: 'turnReady' }
}
