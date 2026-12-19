<script setup lang="ts">
// Root component (TECHNICAL §5): shows the screen for the app screen or game phase, with the ☰
// menu and the dialogs on top, and turns the Back button into "Leave game?" during a game (§5.2).
// Also plays the game's sounds and pauses a turn when the page goes to the background (§7.2).
import { IconMenu2 } from '@tabler/icons-vue'
import { computed, onUnmounted, ref, watch, type Component } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { useGameFeedback } from '@/composables/useGameFeedback'
import type { GamePhase } from '@/core/types'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import GameMenu from '@/overlays/GameMenu.vue'
import GameEndScreen from '@/screens/GameEndScreen.vue'
import HomeScreen from '@/screens/HomeScreen.vue'
import RoundEndScreen from '@/screens/RoundEndScreen.vue'
import SetupScreen from '@/screens/SetupScreen.vue'
import TurnPausedScreen from '@/screens/TurnPausedScreen.vue'
import TurnPlayScreen from '@/screens/TurnPlayScreen.vue'
import TurnReadyScreen from '@/screens/TurnReadyScreen.vue'
import TurnSummaryScreen from '@/screens/TurnSummaryScreen.vue'
import { armBackGuard, disarmBackGuard } from '@/services/backGuard.service'
import { onPageHidden } from '@/services/pageVisibility.service'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
useGameFeedback()

// Screen locked or another app: a running turn pauses and keeps its time; during the 3-2-1 it goes
// back to Ready (TECHNICAL §7.2).
const stopListening = onPageHidden(() => store.pauseTurn())
onUnmounted(stopListening)

const PHASE_SCREENS: Record<GamePhase, Component> = {
  turnReady: TurnReadyScreen,
  turnPlay: TurnPlayScreen,
  turnPaused: TurnPausedScreen,
  turnSummary: TurnSummaryScreen,
  roundEnd: RoundEndScreen,
  gameEnd: GameEndScreen,
}

const currentScreen = computed<Component>(() => {
  if (store.screen === 'setup') return SetupScreen
  if (store.screen === 'game' && store.game) return PHASE_SCREENS[store.game.phase]
  return HomeScreen
})

/**
 * The team whose tint fills the background (STYLE §4.1): the team about to play on Ready, the
 * winner on Game end. Paper everywhere else, and on a draw.
 */
const backgroundTeam = computed(() => {
  const game = store.screen === 'game' ? store.game : null
  if (game?.phase === 'turnReady') return game.currentTeam
  if (game?.phase === 'gameEnd' && store.winner !== 'draw') return store.winner
  return null
})

/** Every new screen fades in; the review slides up like a sheet after the turn (STYLE §6). */
const screenTransition = computed(() =>
  store.screen === 'game' && store.game?.phase === 'turnSummary' ? 'sheet' : 'screen',
)

/** Hidden during Play so nobody opens it by mistake, and after the game (it has its own Home). */
const showMenuButton = computed(() => {
  const phase = store.screen === 'game' ? store.game?.phase : undefined
  return phase !== undefined && phase !== 'turnPlay' && phase !== 'gameEnd'
})

// Overlays are local to this component: never part of the game state, never saved (TECHNICAL §5).
const menuOpen = ref(false)
const dialog = ref<'leaveGame' | 'endGame' | null>(null)

function closeOverlays(): void {
  menuOpen.value = false
  dialog.value = null
}

/** Back pressed outside Home: Setup and Game end go Home; a game in progress asks first. */
function handleBack(): void {
  if (store.screen === 'setup' || store.game?.phase === 'gameEnd') {
    store.goHome()
    return
  }
  menuOpen.value = false
  dialog.value = 'leaveGame'
  armBackGuard(handleBack) // Back used up the guard: keep catching it while the dialog is open
}

watch(
  () => store.screen,
  (screen) => {
    closeOverlays()
    if (screen === 'home') disarmBackGuard()
    else armBackGuard(handleBack)
  },
  { immediate: true },
)

function askEndGame(): void {
  menuOpen.value = false
  dialog.value = 'endGame'
}

/** Home from the menu or "Leave game?": the game stays saved. */
function leaveGame(): void {
  closeOverlays()
  store.goHome()
}

function endGame(): void {
  closeOverlays()
  store.endGame()
}
</script>

<template>
  <div
    class="screen-background"
    :class="backgroundTeam === null ? '' : `team-${backgroundTeam}`"
    aria-hidden="true"
  />

  <header v-if="showMenuButton" class="app-bar">
    <BaseButton :aria-label="t('menu.open')" @click="menuOpen = true">
      <IconMenu2 aria-hidden="true" />
    </BaseButton>
  </header>

  <!-- Only the new screen animates: the old one goes at once, so nothing waits (the 3-2-1 keeps
       its full time) and no card of the next turn shows while the Play screen leaves. -->
  <Transition :name="screenTransition">
    <component :is="currentScreen" />
  </Transition>

  <GameMenu v-if="menuOpen" @close="menuOpen = false" @home="leaveGame" @end-game="askEndGame" />
  <ConfirmDialog
    v-if="dialog === 'leaveGame'"
    :title="t('leaveGame.title')"
    :message="t('leaveGame.message')"
    :confirm-label="t('leaveGame.confirm')"
    :cancel-label="t('leaveGame.stay')"
    :danger="false"
    @confirm="leaveGame"
    @cancel="dialog = null"
  />
  <ConfirmDialog
    v-if="dialog === 'endGame'"
    :title="t('endGame.title')"
    :message="t('endGame.message')"
    :confirm-label="t('endGame.confirm')"
    :cancel-label="t('common.cancel')"
    @confirm="endGame"
    @cancel="dialog = null"
  />
</template>

<style scoped>
.app-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--space-sm);
}

.screen-enter-active {
  transition:
    opacity var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-out);
}

.sheet-enter-active {
  transition:
    opacity var(--dur-sheet) var(--ease-out),
    transform var(--dur-sheet) var(--ease-spring);
}

.screen-enter-from,
.sheet-enter-from {
  opacity: 0;
}

.screen-enter-from {
  transform: translateY(var(--screen-enter-offset));
}

.sheet-enter-from {
  transform: translateY(var(--sheet-enter-offset));
}

/* The leaving screen disappears at once (see the template). */
.screen-leave-active,
.sheet-leave-active {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .screen-enter-from,
  .sheet-enter-from {
    transform: none;
  }
}
</style>
