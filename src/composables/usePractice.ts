// Practice mode (GAMEPLAY §8): loads the cards of the packs switched on in Settings (never 18+, and
// never a card of the game in progress), and plays each action's sound and vibration like a game.
// Its state lives only here, while Practice is open: it never touches the game or the saved game.
import { computed, ref } from 'vue'
import { buildCardPool } from '@/core/deck'
import {
  canPracticeSkip,
  practiceAction,
  practicePool,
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

  const card = computed(() => state.value?.deck[0])
  const guessed = computed(() => state.value?.guessed ?? 0)
  const skipped = computed(() => state.value?.skipped ?? 0)
  const canSkip = computed(() => (state.value ? canPracticeSkip(state.value) : false))
  /** The hand hint on the first card disappears after the first action. */
  const showHint = computed(() => guessed.value + skipped.value === 0)

  function act(action: TurnAction): void {
    if (!state.value) return
    const next = practiceAction(state.value, action)
    if (next === state.value) return
    state.value = next
    if (action === 'guessed') {
      playSound('guessed', streakPitch(next.streak))
      vibrate('guessed')
    } else {
      playSound('skip')
      vibrate('skip')
    }
  }

  return { card, loading, guessed, skipped, canSkip, showHint, act }
}
