// Pinia store for the game (TECHNICAL §3, §7): holds the game in progress and what Setup chose,
// sends every player action to core/engine.ts with the current time, and saves after every change.
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { GAME_RULES, MIN_CARDS_TO_START } from '@/config/game.config'
import { buildCardPool } from '@/core/deck'
import * as engine from '@/core/engine'
import { scoresByRound, totalScores, turnPoints, winner as findWinner } from '@/core/scoring'
import type { GameSetup, GameState } from '@/core/types'
import { isGameSetup, isGameState, isRecord } from '@/core/validation'
import { findPack, loadPacks } from '@/services/packs.service'
import { clearSavedGame, loadSavedGame, saveGame } from '@/services/storage.service'
import { useSettingsStore } from './settings.store'

/** Screens outside the game phases (TECHNICAL §5). 'game' shows the screen of `game.phase`. */
export type AppScreen = 'home' | 'setup' | 'game'

/** A card in the review list (GAMEPLAY §5.1): guessed this turn, and still counted or unticked. */
export interface ReviewCard {
  id: string
  text: string
  counted: boolean
}

/** What is saved: the game plus the setup it came from (needed for Play again). */
interface SavedGame {
  setup: GameSetup
  game: GameState
}

function isSavedGame(value: unknown): value is SavedGame {
  return isRecord(value) && isGameSetup(value.setup) && isGameState(value.game)
}

/**
 * Reads the saved game at app start. A turn that was running when the page closed is paused now
 * (or sent back to Ready if it was in the 3-2-1), so its remaining time is kept (TECHNICAL §7.2).
 */
function restoreSavedGame(): { saved: SavedGame | null; outdated: boolean } {
  const result = loadSavedGame()
  if (result.status === 'outdated') return { saved: null, outdated: true }
  if (result.status === 'none') return { saved: null, outdated: false }
  if (!isSavedGame(result.data)) {
    clearSavedGame() // corrupted: treat as no saved game
    return { saved: null, outdated: false }
  }
  const { setup, game } = result.data
  return { saved: { setup, game: engine.pauseTurn(game, Date.now()) }, outdated: false }
}

/** A plain copy, so the store never shares objects with a screen's form. */
function copySetup(setup: GameSetup): GameSetup {
  return {
    packIds: [...setup.packIds],
    cardCount: setup.cardCount,
    teams: [{ ...setup.teams[0] }, { ...setup.teams[1] }],
  }
}

export const useGameStore = defineStore('game', () => {
  const restored = restoreSavedGame()

  // State. Components read it; only the actions below change it.
  const game = ref<GameState | null>(restored.saved?.game ?? null)
  const setup = ref<GameSetup | null>(restored.saved?.setup ?? null)
  const screen = ref<AppScreen>('home') // the app always opens on Home (TECHNICAL §7.1)
  /** True when an old saved game was deleted at start: Home shows a one-time note. */
  const outdatedSaveDeleted = ref(restored.outdated)

  /** Home shows "Continue game" only for an unfinished game. */
  const canContinue = computed(() => game.value !== null && game.value.phase !== 'gameEnd')
  /** An 18+ pack is in this game: the Ready screen shows a small "18+" pill (GAMEPLAY §3.1). */
  const adultInPlay = computed(
    () => setup.value?.packIds.some((id) => findPack(id)?.adult === true) ?? false,
  )
  const currentCard = computed(() => (game.value ? engine.currentCard(game.value) : undefined))

  // Scores are always computed from the confirmed turns (GAMEPLAY §10).
  /** Points per team per round: roundScores[team][round - 1]. */
  const roundScores = computed<[number[], number[]]>(() =>
    game.value ? scoresByRound(game.value.history, game.value.rules.roundCount) : [[], []],
  )
  const totals = computed<[number, number]>(() =>
    game.value ? totalScores(game.value.history) : [0, 0],
  )
  const winner = computed(() => (game.value ? findWinner(game.value.history) : 'draw'))

  /** The review list: every card guessed this turn, in order, with its tick. */
  const reviewCards = computed<ReviewCard[]>(() => {
    const state = game.value
    const turn = state?.turn
    if (!state || !turn) return []
    return turn.log
      .filter((entry) => entry.action === 'guessed')
      .map((entry) => ({
        id: entry.cardId,
        text: state.cards.find((card) => card.id === entry.cardId)?.text ?? '',
        counted: !turn.untickedCardIds.includes(entry.cardId),
      }))
  })
  /** The live "+7" of the review. */
  const reviewPoints = computed(() => (game.value?.turn ? turnPoints(game.value.turn) : 0))

  // Save after every change, right away ('sync'), so nothing is lost if the page closes.
  // A finished or ended game is deleted from storage (GAMEPLAY §7).
  watch(
    [game, setup],
    () => {
      if (game.value && setup.value && game.value.phase !== 'gameEnd') {
        saveGame({ setup: setup.value, game: game.value })
      } else {
        clearSavedGame()
      }
    },
    { flush: 'sync', immediate: true },
  )

  /** Runs an engine transition on the game, if there is one. */
  function apply(transition: (state: GameState) => GameState): void {
    if (game.value) game.value = transition(game.value)
  }

  // ─── Navigation ───

  function openSetup(): void {
    screen.value = 'setup'
  }

  /** Home from the menu or Back: the game stays saved, a running turn is paused. */
  function goHome(): void {
    apply((state) => engine.pauseTurn(state, Date.now()))
    screen.value = 'home'
  }

  function continueGame(): void {
    if (canContinue.value) screen.value = 'game'
  }

  /** Deletes the game (New game → "Discard the current game?"). */
  function discardGame(): void {
    game.value = null
    setup.value = null
  }

  /** End game from the menu: delete it and go Home, no results (GAMEPLAY §7). */
  function endGame(): void {
    discardGame()
    screen.value = 'home'
  }

  function dismissOutdatedNote(): void {
    outdatedSaveDeleted.value = false
  }

  /**
   * How many different cards the packs give together (duplicates across packs count once).
   * Setup uses it to limit the card count; it loads the packs' cards if needed, changes nothing.
   */
  async function countAvailableCards(packIds: readonly string[]): Promise<number> {
    return buildCardPool(await loadPacks(packIds)).length
  }

  /**
   * Start pressed in Setup: loads the chosen packs, draws the cards and opens the first Ready
   * screen. Returns false (and changes nothing) if the packs don't have enough cards.
   */
  async function startGame(newSetup: GameSetup): Promise<boolean> {
    const chosen = copySetup(newSetup)
    const pool = buildCardPool(await loadPacks(chosen.packIds))
    if (pool.length < MIN_CARDS_TO_START) return false

    const settings = { teams: chosen.teams, cardCount: chosen.cardCount, rules: GAME_RULES }
    game.value = engine.createGame(settings, pool, Math.random)
    setup.value = chosen
    useSettingsStore().rememberSetup(chosen)
    screen.value = 'game'
    return true
  }

  /** Same teams and packs (18+ included), new random cards and starting team (GAMEPLAY §7). */
  function playAgain(): Promise<boolean> {
    return setup.value ? startGame(setup.value) : Promise.resolve(false)
  }

  // ─── Game actions: each passes the current time / a random source to the engine ───

  const startTurn = () => apply((state) => engine.startTurn(state, Date.now()))
  const guess = () => apply((state) => engine.guess(state, Date.now()))
  const skip = () => apply((state) => engine.skip(state, Date.now()))
  const timeUp = () => apply((state) => engine.timeUp(state, Date.now()))
  const pauseTurn = () => apply((state) => engine.pauseTurn(state, Date.now()))
  const resumeTurn = () => apply((state) => engine.resumeTurn(state, Date.now()))
  const toggleReviewCard = (cardId: string) =>
    apply((state) => engine.toggleReviewCard(state, cardId))
  const confirmReview = () => apply((state) => engine.confirmReview(state, Math.random))
  const startNextRound = () => apply((state) => engine.startNextRound(state, Math.random))

  return {
    game,
    setup,
    screen,
    outdatedSaveDeleted,
    canContinue,
    adultInPlay,
    currentCard,
    roundScores,
    totals,
    winner,
    reviewCards,
    reviewPoints,
    countAvailableCards,
    openSetup,
    goHome,
    continueGame,
    discardGame,
    endGame,
    dismissOutdatedNote,
    startGame,
    playAgain,
    startTurn,
    guess,
    skip,
    timeUp,
    pauseTurn,
    resumeTurn,
    toggleReviewCard,
    confirmReview,
    startNextRound,
  }
})
