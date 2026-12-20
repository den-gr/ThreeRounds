<script setup lang="ts">
// Play (GAMEPLAY §4.3, STYLE §5): team pill (with the "+1" pops) and timer ring on top, the round
// badge with the Undo button under the timer, the swipeable card pile (face down with the 3-2-1
// first), and the Skip / Guessed buttons. Plays the clock sounds (3-2-1, last seconds) and keeps
// the screen on during the turn.
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import ActionButtons from '@/components/ActionButtons.vue'
import CardStack from '@/components/CardStack.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import ScorePop from '@/components/ScorePop.vue'
import TeamPill from '@/components/TeamPill.vue'
import TimerRing from '@/components/TimerRing.vue'
import UndoButton from '@/components/UndoButton.vue'
import { useCountdown } from '@/composables/useCountdown'
import { t } from '@/i18n'
import { playSound } from '@/services/feedback.service'
import { allowScreenOff, keepScreenOn } from '@/services/wakeLock.service'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
const { countdown, secondsLeft, fractionLeft, finalSeconds, now } = useCountdown(
  () => store.game?.turn,
  store.timeUp,
)

/** The pile, so the buttons can make the card fly as if it were swiped. */
const stack = ref<InstanceType<typeof CardStack> | null>(null)

const view = computed(() => {
  const game = store.game
  const turn = game?.turn
  if (!game || !turn) return null
  return {
    team: turn.team,
    round: game.round,
    teamName: game.teams[turn.team].name,
    player: turn.playerNumber,
    guessed: turn.log.filter((entry) => entry.action === 'guessed').length,
    /** Skip does nothing on the last card (GAMEPLAY §4.3). */
    canSkip: game.deck.length > 1,
    undoWindowMs: game.rules.undoWindowMs,
  }
})

/** The Guessed or Skip that Undo would take back; checked again on every clock tick. */
const undoable = computed(() => store.undoableAt(now.value))

function undo(): void {
  const action = undoable.value?.action
  // The card comes back from the side it flew to, once the store has taken the action back.
  if (action && store.undo()) stack.value?.comeBack(action === 'guessed' ? 'guessed' : 'skip')
}

// Clock sounds: a beep for 3 and 2, a higher one for 1, then a tick in each of the last seconds.
watch(
  countdown,
  (number, before) => {
    if (number > 0 && number !== before) playSound(number === 1 ? 'countdownLast' : 'countdown')
  },
  { immediate: true },
)
watch(secondsLeft, (seconds, before) => {
  if (finalSeconds.value && seconds > 0 && seconds !== before) playSound('tick')
})

onMounted(keepScreenOn)
onUnmounted(allowScreenOff)
</script>

<template>
  <section v-if="view" class="screen">
    <header class="turn-header">
      <ScorePop :team="view.team" :count="view.guessed">
        <TeamPill
          :team="view.team"
          :label="t('turn.player', { team: view.teamName, player: view.player })"
        />
      </ScorePop>
      <TimerRing
        :team="view.team"
        :seconds="secondsLeft"
        :fraction="fractionLeft"
        :warning="finalSeconds"
      />
    </header>
    <!-- Under the timer, Undo: quiet, and away from the thumb that swipes (STYLE §5.1). -->
    <div class="sub-header">
      <RoundBadge :round="view.round" />
      <UndoButton :last="undoable" :window-ms="view.undoWindowMs" @undo="undo" />
    </div>

    <CardStack
      ref="stack"
      :card-id="store.currentCard?.id"
      :text="store.currentCard?.text"
      :pack-name="store.currentCard?.packName"
      :face-down="countdown > 0"
      :can-skip="view.canSkip"
      @guessed="store.guess()"
      @skip="store.skip()"
    >
      <template #back>
        <span :key="countdown" class="countdown" aria-live="assertive">{{ countdown }}</span>
      </template>
    </CardStack>

    <ActionButtons
      :can-skip="view.canSkip"
      :disabled="countdown > 0"
      @skip="stack?.fling('skip')"
      @guessed="stack?.fling('guessed')"
    />
  </section>
</template>

<style scoped>
.turn-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}

/* Each number fades and shrinks in (STYLE §6: 1.3 → 1). */
.countdown {
  font-size: var(--font-countdown);
  line-height: var(--line-height-card);
  animation: count-in var(--dur-sheet) var(--ease-spring);
}

@keyframes count-in {
  from {
    opacity: 0;
    transform: scale(var(--countdown-from-scale));
  }
}

@media (prefers-reduced-motion: reduce) {
  .countdown {
    animation: none;
  }
}
</style>
