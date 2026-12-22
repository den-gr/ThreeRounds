<script setup lang="ts">
// Ready (GAMEPLAY §4.2, STYLE §8): on the team's tint, so everyone sees whose turn it is from
// across the room. Who is the clue-giver, the round rule, cards left, "18+" if an adult pack is in play,
// the scores, the swipe hint, and Start. The first turn of a game also announces the starting team; the very first Ready screen
// of the app reminds iPhone players that the silent switch mutes the game (STYLE §7).
import { computed } from 'vue'
import AdultPill from '@/components/AdultPill.vue'
import BaseButton from '@/components/BaseButton.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import TeamPill from '@/components/TeamPill.vue'
import TeamScores from '@/components/TeamScores.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'

const store = useGameStore()
const settings = useSettingsStore()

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

const showSilentHint = computed(
  () => settings.settings.soundOn && !settings.settings.silentHintSeen,
)

function start(): void {
  if (showSilentHint.value) settings.markSilentHintSeen()
  store.startTurn()
}
</script>

<template>
  <section v-if="view" class="screen">
    <div class="who">
      <p v-if="view.isFirstTurn" class="title">{{ t('ready.starts', { team: view.teamName }) }}</p>
      <TeamPill :team="view.team" :label="view.teamName" />
      <h1 class="title">{{ t('ready.clueGiver', { player: view.player }) }}</h1>
      <RoundBadge :round="view.round" with-rule />
      <p class="pill small">{{ t('ready.cardsLeft', { count: view.cardsLeft }) }}</p>
      <AdultPill v-if="store.adultInPlay" />
    </div>

    <TeamScores
      :teams="view.teams"
      :lines="[{ label: t('scores.total'), values: store.totals, main: true }]"
    />

    <div class="screen-actions">
      <p v-if="showSilentHint" class="pill small hint">{{ t('ready.silentHint') }}</p>
      <p class="pill small hint">{{ t('ready.swipeHint') }}</p>
      <BaseButton variant="primary" @click="start">{{ t('ready.start') }}</BaseButton>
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

/* Small text sits on a white pill, never directly on the tinted background (STYLE §4.1). */
.pill {
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--color-card);
}

.hint {
  align-self: center;
  text-align: center;
}
</style>
