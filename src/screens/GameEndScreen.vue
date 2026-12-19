<script setup lang="ts">
// Game end (GAMEPLAY §7, STYLE §8): on the winner's tint (paper for a draw), "Team A wins!" or
// "Draw!", the full score table, Play again and Home. The confetti comes in M5.
// The saved game is already deleted at this point.
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import ScoreBoard from '@/components/ScoreBoard.vue'
import TeamPill from '@/components/TeamPill.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()

const view = computed(() => {
  const game = store.game
  if (!game) return null
  const winner = store.winner
  return {
    teams: game.teams,
    rounds: game.rules.roundCount,
    winner: winner === 'draw' ? null : { index: winner, name: game.teams[winner].name },
  }
})

/** If the packs can't be loaded again (e.g. offline), Setup explains what's wrong. */
async function playAgain(): Promise<void> {
  if (!(await store.playAgain())) store.openSetup()
}
</script>

<template>
  <section v-if="view" class="screen">
    <div class="result">
      <template v-if="view.winner">
        <TeamPill :team="view.winner.index" :label="view.winner.name" />
        <h1 class="title">{{ t('gameEnd.wins', { team: view.winner.name }) }}</h1>
      </template>
      <h1 v-else class="title">{{ t('gameEnd.draw') }}</h1>
    </div>
    <ScoreBoard
      :teams="view.teams"
      :round-scores="store.roundScores"
      :totals="store.totals"
      :rounds="view.rounds"
    />
    <div class="screen-actions">
      <BaseButton variant="primary" @click="playAgain">{{ t('gameEnd.playAgain') }}</BaseButton>
      <BaseButton @click="store.goHome()">{{ t('gameEnd.home') }}</BaseButton>
    </div>
  </section>
</template>

<style scoped>
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  margin-top: auto;
}
</style>
