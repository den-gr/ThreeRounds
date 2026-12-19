<script setup lang="ts">
// Ready (GAMEPLAY §4.2, STYLE §8): on the team's tint, so everyone sees whose turn it is from
// across the room. Who describes, the round rule, cards left, the scores, and Start.
// The first turn of a game also announces the starting team.
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import TeamPill from '@/components/TeamPill.vue'
import TeamScores from '@/components/TeamScores.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()

const view = computed(() => {
  const game = store.game
  if (!game) return null
  const team = game.currentTeam
  return {
    team,
    round: game.round,
    teams: game.teams,
    teamName: game.teams[team].name,
    player: game.nextPlayer[team],
    isFirstTurn: game.history.length === 0,
    cardsLeft: game.deck.length,
  }
})
</script>

<template>
  <section v-if="view" class="screen">
    <div class="who">
      <p v-if="view.isFirstTurn" class="title">{{ t('ready.starts', { team: view.teamName }) }}</p>
      <TeamPill :team="view.team" :label="view.teamName" />
      <h1 class="title">{{ t('ready.describes', { player: view.player }) }}</h1>
      <RoundBadge :round="view.round" with-rule />
      <p class="cards-left small">{{ t('ready.cardsLeft', { count: view.cardsLeft }) }}</p>
    </div>

    <TeamScores
      :teams="view.teams"
      :lines="[{ label: t('scores.total'), values: store.totals, main: true }]"
    />

    <div class="screen-actions">
      <BaseButton variant="primary" @click="store.startTurn()">{{ t('ready.start') }}</BaseButton>
    </div>
  </section>
</template>

<style scoped>
.who {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  margin-block: auto;
  text-align: center;
}

.cards-left {
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--color-card);
}
</style>
