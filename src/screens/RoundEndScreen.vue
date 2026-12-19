<script setup lang="ts">
// Round end (GAMEPLAY §6.1, STYLE §8): two team columns with this round's points and the total,
// then the rule of the next round and Next. The count-up animation comes in M5.
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import TeamScores from '@/components/TeamScores.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()

const view = computed(() => {
  const game = store.game
  if (!game) return null
  const index = game.round - 1
  const [a, b] = store.roundScores
  return {
    round: game.round,
    teams: game.teams,
    lines: [
      {
        label: t('rounds.title', { number: game.round }),
        values: [a[index] ?? 0, b[index] ?? 0] as const,
        main: true,
      },
      { label: t('scores.total'), values: store.totals },
    ],
  }
})
</script>

<template>
  <section v-if="view" class="screen">
    <h1 class="title">{{ t('roundEnd.title', { number: view.round }) }}</h1>
    <TeamScores :teams="view.teams" :lines="view.lines" />
    <div class="next">
      <h2 class="title">{{ t('roundEnd.nextRound') }}</h2>
      <RoundBadge :round="view.round + 1" with-rule />
    </div>
    <div class="screen-actions">
      <BaseButton variant="primary" @click="store.startNextRound()">
        {{ t('roundEnd.next') }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.next {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-block: auto;
}
</style>
