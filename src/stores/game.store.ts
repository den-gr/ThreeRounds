// Pinia store for the game (TECHNICAL §3, §7): holds the game in progress and what Setup chose,
// sends every player action to core/engine.ts with the current time, and saves after every change.
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { GAME_RULES, MIN_CARDS_TO_START } from '@/config/game.config'
import { buildCardPool } from '@/core/deck'
import * as engine from '@/core/engine'
import {
  reviewCards as listReviewCards,
  scoresByRound,
  timeUpReviewCard,
  totalScores,
  turnPoints,
  winner as findWinner,
} from '@/core/scoring'
import type { GameSetup, GameState, ReviewCard, TurnLogEntry } from '@/core/types'
import { undoableAction, undoLastAction } from '@/core/undo'
import { findPack, loadPacks } from '@/services/packs.service'
import { clearSavedGame, saveGame } from '@/services/storage.service'
import { copySetup, restoreSavedGame } from './savedGame'
import { useSettingsStore } from './settings.store'

/** Screens outside the game phases (TECHNICAL §5). 'game' shows the screen of `game.phase`. */
export type AppScreen = 'home' | 'setup' | 'game'

export const useGameStore = defineStore('game', () => {
  const restored = restoreSavedGame(Date.now())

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
  const reviewCards = computed<ReviewCard[]>(() =>
    game.value?.turn ? listReviewCards(game.value.cards, game.value.turn) : [],
  )
  /** The review's last row: the card on screen when time ran out, unticked at first. */
  const timeUpCard = computed<ReviewCard | null>(() =>
    game.value?.turn ? timeUpReviewCard(game.value.cards, game.value.turn) : null,
  )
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

  /**
   * The Guessed or Skip that Undo would take back at `now`, if any. A function of the time, not a
   * computed value: the Play screen asks again on every clock tick, so the button goes on time.
   */
  function undoableAt(now: number): TurnLogEntry | undefined {
    return game.value ? undoableAction(game.value, now) : undefined
  }

  /** Undo pressed: takes back the last Guessed or Skip. Returns false if it was too late. */
  function undo(): boolean {
    const before = game.value
    apply((state) => undoLastAction(state, Date.now()))
    return game.value !== before
  }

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
    timeUpCard,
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
    undoableAt,
    undo,
  }
})
