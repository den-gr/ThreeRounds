<script setup lang="ts">
// Play (GAMEPLAY §4.3, STYLE §5.1): team pill and timer ring on top, the round badge, the card
// pile (face down with the 3-2-1 first), and the Skip / Guessed buttons.
// The swipe, sounds and vibration come in M4.
import { computed } from 'vue'
import ActionButtons from '@/components/ActionButtons.vue'
import CardStack from '@/components/CardStack.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import TeamPill from '@/components/TeamPill.vue'
import TimerRing from '@/components/TimerRing.vue'
import { useCountdown } from '@/composables/useCountdown'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
const { countdown, secondsLeft, fractionLeft, finalSeconds } = useCountdown(
  () => store.game?.turn,
  store.timeUp,
)

const view = computed(() => {
  const game = store.game
  const turn = game?.turn
  if (!game || !turn) return null
  return {
    team: turn.team,
    round: game.round,
    teamName: game.teams[turn.team].name,
    player: turn.playerNumber,
    /** Skip does nothing on the last card (GAMEPLAY §4.3). */
    canSkip: game.deck.length > 1,
  }
})
</script>

<template>
  <section v-if="view" class="screen">
    <header class="turn-header">
      <TeamPill
        :team="view.team"
        :label="t('turn.player', { team: view.teamName, player: view.player })"
      />
      <TimerRing
        :team="view.team"
        :seconds="secondsLeft"
        :fraction="fractionLeft"
        :warning="finalSeconds"
      />
    </header>
    <RoundBadge :round="view.round" class="badge" />

    <CardStack
      :text="store.currentCard?.text"
      :pack-name="store.currentCard?.packName"
      :face-down="countdown > 0"
    >
      <template #back>
        <span class="countdown" aria-live="assertive">{{ countdown }}</span>
      </template>
    </CardStack>

    <ActionButtons
      :can-skip="view.canSkip"
      :disabled="countdown > 0"
      @skip="store.skip()"
      @guessed="store.guess()"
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

.badge {
  align-self: flex-start;
}

.countdown {
  font-size: var(--font-countdown);
  line-height: var(--line-height-card);
}
</style>
