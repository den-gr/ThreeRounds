// Tests for stores/game.store.ts, and the M2 "done when" check (TECHNICAL §14): start a game,
// play turns, reload the page and continue where it stopped.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_VERSION } from '@/config/app.config'
import { COUNTDOWN_MS, GAME_RULES, ROUND_COUNT, TURN_DURATION_MS } from '@/config/game.config'
import { STORAGE_KEYS } from '@/config/storage.config'
import type { GameSetup } from '@/core/types'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'
import { createMemoryStorage } from '../support/memoryStorage'

const setup: GameSetup = {
  packIds: ['en-movies', 'en-famous-people'],
  cardCount: 30,
  teams: [
    { name: 'Cats', playerCount: 2 },
    { name: 'Dogs', playerCount: 3 },
  ],
}

/** Like closing and reopening the page: a fresh store reading the same localStorage. */
function reload() {
  setActivePinia(createPinia())
  return useGameStore()
}

const savedGame = () => localStorage.getItem(STORAGE_KEYS.game)

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage())
  vi.useFakeTimers() // fake clock: Date.now() moves only with vi.advanceTimersByTime
  vi.setSystemTime(1_000_000)
  setActivePinia(createPinia())
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('starting a game', () => {
  it('draws the cards and opens the first Ready screen', async () => {
    const store = useGameStore()
    expect(await store.startGame(setup)).toBe(true)
    expect(store.screen).toBe('game')
    expect(store.game?.phase).toBe('turnReady')
    expect(store.game?.cards).toHaveLength(30)
    expect(savedGame()).not.toBeNull()
  })

  it('remembers the setup for next time', async () => {
    await useGameStore().startGame(setup)
    expect(useSettingsStore().settings.lastPackIds).toEqual(setup.packIds)
  })

  it('knows when an 18+ pack is in play, and keeps it for Play again', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    expect(store.adultInPlay).toBe(false)
    await store.startGame({ ...setup, packIds: ['en-movies', 'en-after-dark'] })
    expect(store.adultInPlay).toBe(true)
    await store.playAgain()
    expect(store.adultInPlay).toBe(true)
    expect(useSettingsStore().settings.lastPackIds).toEqual(['en-movies']) // never remembered
  })

  it('refuses packs without enough cards and changes nothing', async () => {
    const store = useGameStore()
    expect(await store.startGame({ ...setup, packIds: ['xx-nope'] })).toBe(false)
    expect(store.game).toBeNull()
    expect(store.screen).toBe('home')
  })
})

describe('what the screens show', () => {
  it('counts the different cards of the chosen packs for Setup', async () => {
    const store = useGameStore()
    const movies = await store.countAvailableCards(['en-movies'])
    expect(movies).toBeGreaterThan(0)
    expect(await store.countAvailableCards(['en-movies', 'en-movies'])).toBe(movies)
    expect(await store.countAvailableCards([])).toBe(0)
    expect(store.game).toBeNull()
  })

  it('lists the cards to review with their ticks, and the live points', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    const first = store.currentCard
    store.guess()
    store.guess()
    vi.advanceTimersByTime(TURN_DURATION_MS)
    store.timeUp()
    expect(store.reviewCards).toHaveLength(2)
    expect(store.reviewCards[0]).toEqual({ id: first?.id, text: first?.text, counted: true })
    expect(store.reviewPoints).toBe(2)

    store.toggleReviewCard(first?.id ?? '')
    expect(store.reviewCards[0]?.counted).toBe(false)
    expect(store.reviewPoints).toBe(1)
  })

  it('offers the card on screen at 0, unticked; ticked, it counts and is saved', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    store.guess()
    const onScreen = store.currentCard
    vi.advanceTimersByTime(TURN_DURATION_MS)
    store.timeUp()
    expect(store.timeUpCard).toEqual({ id: onScreen?.id, text: onScreen?.text, counted: false })
    expect(store.reviewPoints).toBe(1)

    store.toggleReviewCard(onScreen?.id ?? '')
    expect(store.timeUpCard?.counted).toBe(true)
    expect(store.reviewPoints).toBe(2)
    expect(reload().game?.turn?.timeUpCard?.counted).toBe(true)
  })

  it('offers Undo for a moment after an action, then takes that one action back and saves it', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    const first = store.currentCard
    expect(store.undoableAt(Date.now())).toBeUndefined() // nothing done yet
    store.guess()
    expect(store.undoableAt(Date.now())).toMatchObject({ cardId: first?.id, action: 'guessed' })
    expect(store.undoableAt(Date.now() + GAME_RULES.undoWindowMs)).toBeUndefined() // too late

    expect(store.undo()).toBe(true)
    expect(store.currentCard).toEqual(first)
    expect(store.game?.turn?.log).toHaveLength(0)
    expect(reload().game?.turn?.log).toHaveLength(0) // saved like any other change
  })

  it('undoes only the last action, once', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    store.guess()
    store.skip()
    expect(store.undo()).toBe(true)
    expect(store.undo()).toBe(false)
    expect(store.game?.turn?.log.map((entry) => entry.action)).toEqual(['guessed'])
  })

  it('computes the scores per round and the totals from the confirmed turns', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    const team = store.game?.currentTeam ?? 0
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    store.guess()
    store.guess()
    store.guess()
    vi.advanceTimersByTime(TURN_DURATION_MS)
    store.timeUp()
    expect(store.totals).toEqual([0, 0]) // nothing counts before Confirm
    store.confirmReview()
    expect(store.totals[team]).toBe(3)
    expect(store.roundScores[team]).toEqual([3, 0, 0])
    expect(store.winner).toBe(team)
  })
})

describe('reload and resume', () => {
  it('opens on Home and continues a turn with the time it had left', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS)
    store.guess()
    store.guess()
    store.skip()
    vi.advanceTimersByTime(10_000) // ...then the page is closed
    const deckBefore = store.game?.deck

    const after = reload()
    expect(after.screen).toBe('home')
    expect(after.canContinue).toBe(true)
    expect(after.game?.phase).toBe('turnPaused')
    expect(after.game?.turn?.remainingMs).toBe(TURN_DURATION_MS - 10_000)
    expect(after.game?.deck).toEqual(deckBefore)
    expect(after.game?.turn?.log).toHaveLength(3)

    after.continueGame()
    expect(after.screen).toBe('game')
    after.resumeTurn()
    vi.advanceTimersByTime(TURN_DURATION_MS - 10_000)
    after.timeUp()
    after.confirmReview()
    expect(after.game?.history[0]?.solvedCardIds).toHaveLength(2)
    expect(after.game?.phase).toBe('turnReady')
  })

  it('goes back to Ready after a reload during the 3-2-1', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS - 1)
    expect(reload().game).toMatchObject({ phase: 'turnReady', turn: null })
  })

  it('deletes a game saved by another app version and shows the note once', async () => {
    await useGameStore().startGame(setup)
    const saved = JSON.parse(savedGame() ?? '{}')
    localStorage.setItem(STORAGE_KEYS.game, JSON.stringify({ ...saved, appVersion: 'other' }))
    expect(APP_VERSION).not.toBe('other')

    const after = reload()
    expect(after.game).toBeNull()
    expect(after.outdatedSaveDeleted).toBe(true)
    expect(savedGame()).toBeNull()
    after.dismissOutdatedNote()
    expect(after.outdatedSaveDeleted).toBe(false)
  })

  it('treats a corrupted save as no saved game', () => {
    localStorage.setItem(STORAGE_KEYS.game, JSON.stringify({ appVersion: APP_VERSION, data: 1 }))
    const store = reload()
    expect(store.game).toBeNull()
    expect(store.canContinue).toBe(false)
  })
})

describe('leaving and ending', () => {
  it('Home keeps the game saved and pauses a running turn', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.startTurn()
    vi.advanceTimersByTime(COUNTDOWN_MS + 1_000)
    store.goHome()
    expect(store.screen).toBe('home')
    expect(store.game?.phase).toBe('turnPaused')
    expect(reload().canContinue).toBe(true)
  })

  it('End game deletes the saved game', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    store.endGame()
    expect(store.game).toBeNull()
    expect(savedGame()).toBeNull()
  })

  it('deletes the save when the game is over, and Play again starts a fresh game', async () => {
    const store = useGameStore()
    await store.startGame(setup)
    for (let round = 1; round <= ROUND_COUNT; round++) {
      store.startTurn()
      vi.advanceTimersByTime(COUNTDOWN_MS)
      for (let i = 0; i < setup.cardCount; i++) store.guess() // one turn guesses every card
      store.confirmReview()
      if (round < ROUND_COUNT) store.startNextRound()
    }
    expect(store.game?.phase).toBe('gameEnd')
    expect(savedGame()).toBeNull()
    expect(store.canContinue).toBe(false)

    expect(await store.playAgain()).toBe(true)
    expect(store.game).toMatchObject({ phase: 'turnReady', round: 1, history: [] })
    expect(store.setup?.teams).toEqual(setup.teams)
  })
})
