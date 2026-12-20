// Practice mode (GAMEPLAY §8): loads the cards of the packs switched on in Settings (never 18+, and
// never a card of the game in progress), plays each action's sound and vibration like a game, and
// offers the same short Undo. Its state lives only here, while Practice is open: it never touches
// the game or the saved game.
import { computed, onUnmounted, ref } from 'vue'
import { UNDO_WINDOW_MS } from '@/config/game.config'
import { buildCardPool } from '@/core/deck'
import {
  canPracticeSkip,
  practiceAction,
  practicePool,
  practiceUndo,
  practiceUndoable,
  startPractice,
  type PracticeState,
} from '@/core/practice'
import type { TurnAction } from '@/core/types'
import { playSound, vibrate } from '@/services/feedback.service'
import { loadPacks } from '@/services/packs.service'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'
import { streakPitch } from './useGameFeedback'

export function usePractice() {
  // Read once when Practice opens: the game can't change while Practice covers the screen.
  const gameCards = useGameStore().game?.cards ?? []
  const packIds = useSettingsStore().packsOn.map((pack) => pack.id)

  const state = ref<PracticeState | null>(null)
  const loading = ref(true)
  void loadPacks(packIds).then((packs) => {
    state.value = startPractice(practicePool(buildCardPool(packs), gameCards), Math.random)
    loading.value = false
  })

  /**
   * The time Undo is checked against. Practice has no turn clock, so it is updated at each action
   * and once more when the action's Undo time is over (then the button goes).
   */
  const now = ref(Date.now())
  let undoTimer: ReturnType<typeof setTimeout> | undefined
  onUnmounted(() => clearTimeout(undoTimer))
  function updateClock(): void {
    now.value = Date.now()
    clearTimeout(undoTimer)
    undoTimer = setTimeout(() => (now.value = Date.now()), UNDO_WINDOW_MS)
  }

  /** The hand hint on the first card goes at the first action, and doesn't come back. */
  const acted = ref(false)

  const card = computed(() => state.value?.deck[0])
  const guessed = computed(() => state.value?.guessed ?? 0)
  const skipped = computed(() => state.value?.skipped ?? 0)
  const canSkip = computed(() => (state.value ? canPracticeSkip(state.value) : false))
  const showHint = computed(() => !acted.value)
  /** The action Undo would take back, if any. */
  const undoable = computed(() => (state.value ? practiceUndoable(state.value, now.value) : null))

  function act(action: TurnAction): void {
    if (!state.value) return
    const next = practiceAction(state.value, action, Date.now())
    if (next === state.value) return
    state.value = next
    acted.value = true
    updateClock()
    if (action === 'guessed') {
      playSound('guessed', streakPitch(next.streak))
      vibrate('guessed')
    } else {
      playSound('skip')
      vibrate('skip')
    }
  }

  /** Undo pressed: returns the action taken back (for the card's way back), or null if too late. */
  function undo(): TurnAction | null {
    if (!state.value) return null
    const action = state.value.last?.action ?? null
    const next = practiceUndo(state.value, Date.now())
    if (next === state.value) return null
    state.value = next
    now.value = Date.now()
    playSound('undo')
    return action
  }

  return { card, loading, guessed, skipped, canSkip, showHint, undoable, act, undo }
}
