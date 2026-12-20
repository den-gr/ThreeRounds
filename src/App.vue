<script setup lang="ts">
// Root component (TECHNICAL §5): shows the screen for the app screen or game phase, with the
// overlays on top (☰ menu, Tutorial, Settings, Practice, dialogs; their logic and the Back button's
// are in useOverlays). Also plays the game's sounds, pauses a turn when the page goes to the
// background (§7.2), and reloads when it comes back out of date (§7.1).
import { IconMenu2 } from '@tabler/icons-vue'
import { computed, onUnmounted, type Component } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { useGameFeedback } from '@/composables/useGameFeedback'
import { useOverlays } from '@/composables/useOverlays'
import type { GamePhase } from '@/core/types'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import GameMenu from '@/overlays/GameMenu.vue'
import PracticeOverlay from '@/overlays/PracticeOverlay.vue'
import SettingsOverlay from '@/overlays/SettingsOverlay.vue'
import TutorialOverlay from '@/overlays/TutorialOverlay.vue'
import GameEndScreen from '@/screens/GameEndScreen.vue'
import HomeScreen from '@/screens/HomeScreen.vue'
import RoundEndScreen from '@/screens/RoundEndScreen.vue'
import SetupScreen from '@/screens/SetupScreen.vue'
import TurnPausedScreen from '@/screens/TurnPausedScreen.vue'
import TurnPlayScreen from '@/screens/TurnPlayScreen.vue'
import TurnReadyScreen from '@/screens/TurnReadyScreen.vue'
import TurnSummaryScreen from '@/screens/TurnSummaryScreen.vue'
import { onPageHidden, onPageShown, reloadPage } from '@/services/pageVisibility.service'
import { savedDataChangedElsewhere } from '@/services/storage.service'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
useGameFeedback()
// Overlays are local to this component: never part of the game state, never saved (TECHNICAL §5).
const {
  dialog,
  isOpen,
  openOverlay,
  closeTopOverlay,
  openFromMenu,
  closeDialog,
  askEndGame,
  leaveGame,
  endGame,
} = useOverlays()

// Screen locked or another app: a running turn pauses and keeps its time; during the 3-2-1 it goes
// back to Ready (TECHNICAL §7.2).
const stopWatchingHidden = onPageHidden(() => store.pauseTurn())
// Back on screen: if another copy of the app (a second tab, or an older page that Back brought
// back from the browser's memory) changed the saved game meanwhile, this copy is out of date. It
// reloads, so it opens on Home with Continue game, like after any reload (TECHNICAL §7.1).
const stopWatchingShown = onPageShown(() => {
  if (savedDataChangedElsewhere()) reloadPage()
})
onUnmounted(() => {
  stopWatchingHidden()
  stopWatchingShown()
})

const PHASE_SCREENS: Record<GamePhase, Component> = {
  turnReady: TurnReadyScreen,
  turnPlay: TurnPlayScreen,
  turnPaused: TurnPausedScreen,
  turnSummary: TurnSummaryScreen,
  roundEnd: RoundEndScreen,
  gameEnd: GameEndScreen,
}

/** The screen of the game phase; Home and Setup are shown on their own (they open overlays). */
const phaseScreen = computed<Component | null>(() =>
  store.screen === 'game' && store.game ? PHASE_SCREENS[store.game.phase] : null,
)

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
</script>

<template>
  <div
    class="screen-background"
    :class="backgroundTeam === null ? '' : `team-${backgroundTeam}`"
    aria-hidden="true"
  />

  <header v-if="showMenuButton" class="app-bar">
    <BaseButton :aria-label="t('menu.open')" @click="openOverlay('menu')">
      <IconMenu2 aria-hidden="true" />
    </BaseButton>
  </header>

  <!-- Only the new screen animates: the old one goes at once, so nothing waits (the 3-2-1 keeps
       its full time) and no card of the next turn shows while the Play screen leaves. -->
  <Transition :name="screenTransition">
    <component :is="phaseScreen" v-if="phaseScreen" />
    <SetupScreen v-else-if="store.screen === 'setup'" @practice="openOverlay('practice')" />
    <HomeScreen v-else @tutorial="openOverlay('tutorial')" @settings="openOverlay('settings')" />
  </Transition>

  <GameMenu
    v-if="isOpen('menu')"
    @close="closeTopOverlay"
    @tutorial="openFromMenu('tutorial')"
    @home="leaveGame"
    @end-game="askEndGame"
  />
  <TutorialOverlay
    v-if="isOpen('tutorial')"
    :with-practice="store.screen !== 'game'"
    @close="closeTopOverlay"
    @practice="openOverlay('practice')"
  />
  <SettingsOverlay v-if="isOpen('settings')" @close="closeTopOverlay" />
  <PracticeOverlay v-if="isOpen('practice')" @close="closeTopOverlay" />
  <ConfirmDialog
    v-if="dialog === 'leaveGame'"
    :title="t('leaveGame.title')"
    :message="t('leaveGame.message')"
    :confirm-label="t('leaveGame.confirm')"
    :cancel-label="t('leaveGame.stay')"
    :danger="false"
    @confirm="leaveGame"
    @cancel="closeDialog"
  />
  <ConfirmDialog
    v-if="dialog === 'endGame'"
    :title="t('endGame.title')"
    :message="t('endGame.message')"
    :confirm-label="t('endGame.confirm')"
    :cancel-label="t('common.cancel')"
    @confirm="endGame"
    @cancel="closeDialog"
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
