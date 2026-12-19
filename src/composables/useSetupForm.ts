// The Setup form (GAMEPLAY §3): the choices being edited, the number of different cards in the
// chosen packs, and whether Start is allowed. Choices stay in the form until Start is pressed.
import { computed, ref, watch } from 'vue'
import {
  CARD_COUNT_OPTIONS,
  MIN_CARDS_TO_START,
  RECOMMENDED_MAX_PLAYERS,
} from '@/config/game.config'
import {
  cleanTeamName,
  defaultPackIds,
  fitCardCount,
  setupProblem,
  tooManyPlayers,
} from '@/core/setup'
import type { GameSetup, Team } from '@/core/types'
import { locale, t } from '@/i18n'
import { packsForLanguage } from '@/services/packs.service'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'

export function useSetupForm() {
  const gameStore = useGameStore()
  const last = useSettingsStore().settings

  /** The card language follows the UI language for now (TECHNICAL §6). 18+ packs come in M6. */
  const offeredPacks = computed(() => packsForLanguage(locale.value).filter((pack) => !pack.adult))

  // The choices, starting from the last game's (GAMEPLAY §3 defaults).
  const packIds = ref<string[]>(defaultPackIds(last.lastPackIds, offeredPacks.value))
  const chosenCardCount = ref(last.cardCount)
  const teams = ref<[Team, Team]>([{ ...last.teams[0] }, { ...last.teams[1] }])
  const defaultNames = computed(() => [t('teams.defaultNameA'), t('teams.defaultNameB')] as const)

  /** Different cards in the chosen packs (null until first counted), and whether a count runs. */
  const poolSize = ref<number | null>(null)
  const counting = ref(false)
  let latestRequest = 0
  watch(
    packIds,
    async (ids) => {
      const request = ++latestRequest
      counting.value = true
      const size = await gameStore.countAvailableCards(ids)
      if (request !== latestRequest) return // the choice changed meanwhile: a newer count follows
      poolSize.value = size
      counting.value = false
    },
    { immediate: true },
  )

  /** The card count used: the chosen one, or less if the packs can't fill it. */
  const cardCount = computed(() =>
    poolSize.value === null
      ? chosenCardCount.value
      : fitCardCount(chosenCardCount.value, poolSize.value),
  )
  const isCountAvailable = (count: number) => poolSize.value === null || count <= poolSize.value
  /** Some card counts are unavailable: Setup explains why. */
  const countsLimited = computed(
    () => !isCountAvailable(CARD_COUNT_OPTIONS[CARD_COUNT_OPTIONS.length - 1] ?? 0),
  )

  /** The setup as the game will use it: names cleaned, card count fitted to the packs. */
  const result = computed<GameSetup>(() => {
    const [a, b] = teams.value
    const [nameA, nameB] = defaultNames.value
    return {
      packIds: [...packIds.value],
      cardCount: cardCount.value,
      teams: [
        { name: cleanTeamName(a.name, nameA), playerCount: a.playerCount },
        { name: cleanTeamName(b.name, nameB), playerCount: b.playerCount },
      ],
    }
  })

  const problem = computed(() =>
    counting.value || poolSize.value === null ? null : setupProblem(result.value, poolSize.value),
  )
  const problemText = computed(() => {
    const count = poolSize.value ?? 0
    switch (problem.value) {
      case 'noPacks':
        return t('setup.problems.noPacks')
      case 'notEnoughCards':
        return t('setup.problems.notEnoughCards', { count, min: MIN_CARDS_TO_START })
      case 'cardCountTooHigh':
        return t('setup.problems.cardCountTooHigh', { count })
      case 'sameTeamNames':
        return t('setup.problems.sameTeamNames')
      default:
        return ''
    }
  })
  const playersHint = computed(() =>
    tooManyPlayers(teams.value) ? t('setup.tooManyPlayers', { max: RECOMMENDED_MAX_PLAYERS }) : '',
  )

  const starting = ref(false)
  const canStart = computed(() => !counting.value && problem.value === null && !starting.value)

  function togglePack(id: string): void {
    const chosen = new Set(packIds.value)
    if (chosen.has(id)) chosen.delete(id)
    else chosen.add(id)
    // Keep the order of the list, so the same choice always gives the same card pool.
    packIds.value = offeredPacks.value.map((pack) => pack.id).filter((packId) => chosen.has(packId))
  }

  async function start(): Promise<void> {
    if (!canStart.value) return
    starting.value = true
    try {
      await gameStore.startGame(result.value)
    } finally {
      starting.value = false
    }
  }

  return {
    offeredPacks,
    packIds,
    chosenCardCount,
    cardCount,
    isCountAvailable,
    countsLimited,
    teams,
    defaultNames,
    poolSize,
    counting,
    problemText,
    playersHint,
    canStart,
    togglePack,
    start,
  }
}
