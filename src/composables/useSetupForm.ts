// The Setup form (GAMEPLAY §3): the choices being edited (packs switched on in Settings, plus the
// 18+ group once confirmed), the number of different cards in the chosen packs, and whether Start
// is allowed. Choices stay in the form until Start is pressed.
import { computed, ref, watch } from 'vue'
import {
  MAX_CARD_COUNT,
  MIN_CARD_COUNT,
  MIN_CARDS_TO_START,
  RECOMMENDED_MAX_PLAYERS,
} from '@/config/game.config'
import {
  cleanTeamName,
  defaultPackIds,
  maxCardCount,
  setupProblem,
  tooManyPlayers,
} from '@/core/setup'
import type { GameSetup, Team } from '@/core/types'
import { isDefaultTeamName, t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'

export function useSetupForm() {
  const gameStore = useGameStore()
  const settingsStore = useSettingsStore()
  const last = settingsStore.settings

  /** The card language's packs switched on in Settings (card language: TECHNICAL §6). */
  const offeredPacks = computed(() => settingsStore.packsOn)
  /** The card language's 18+ packs switched on in Settings, in their own group (GAMEPLAY §3.1). */
  const adultPacks = computed(() => settingsStore.adultPacksOn)
  /**
   * The 18+ group opens only after the players confirm their age, and only for this Setup: the
   * confirmation is never saved, so every new Setup starts with the group closed.
   */
  const adultPacksShown = ref(false)
  function showAdultPacks(): void {
    adultPacksShown.value = true
  }

  // The choices, starting from the last game's (GAMEPLAY §3 defaults). Never an adult pack.
  const packIds = ref<string[]>(defaultPackIds(last.lastPackIds, offeredPacks.value))
  const chosenCardCount = ref(last.cardCount)
  const defaultNames = computed(() => [t('teams.defaultNameA'), t('teams.defaultNameB')] as const)
  /** A name nobody typed ("Team A") is shown in the current language ("Squadra A"). */
  const inLanguage = (team: Team, defaultName: string): Team => ({
    ...team,
    name: isDefaultTeamName(team.name) ? defaultName : team.name,
  })
  const teams = ref<[Team, Team]>([
    inLanguage(last.teams[0], defaultNames.value[0]),
    inLanguage(last.teams[1], defaultNames.value[1]),
  ])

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

  /** No pack chosen, or too few cards for any game: Start is refused and a message says why. */
  const tooFewCards = computed(() => poolSize.value !== null && poolSize.value < MIN_CARDS_TO_START)
  /**
   * The slider's end: what the chosen packs can fill (43 cards → 40). While the cards are being
   * counted, `poolSize` still holds the last count, so the slider doesn't jump meanwhile. With too
   * few cards it keeps its full length (greyed out), so it doesn't shrink to "20 … 20" and grow
   * back when a pack is chosen again.
   */
  const maxCount = computed(() =>
    poolSize.value === null || tooFewCards.value ? MAX_CARD_COUNT : maxCardCount(poolSize.value),
  )
  /**
   * The card count used: the chosen one, or less if the packs can't fill it. The choice itself is
   * kept, so it comes back when more packs are chosen.
   */
  const cardCount = computed(() => Math.min(chosenCardCount.value, maxCount.value))
  /** Nothing to choose: too few cards, or only enough for the minimum. */
  const sliderLocked = computed(() => tooFewCards.value || maxCount.value <= MIN_CARD_COUNT)
  /**
   * The packs limit the slider: Setup says how many cards they have. (With too few cards for a
   * game the slider keeps its length, and the problem message says it instead.)
   */
  const countsLimited = computed(() => maxCount.value < MAX_CARD_COUNT)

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
    packIds.value = [...offeredPacks.value, ...adultPacks.value]
      .map((pack) => pack.id)
      .filter((packId) => chosen.has(packId))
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
    adultPacks,
    adultPacksShown,
    showAdultPacks,
    packIds,
    chosenCardCount,
    cardCount,
    maxCount,
    sliderLocked,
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
