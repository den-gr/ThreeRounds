<script setup lang="ts">
// Review (GAMEPLAY §5.1, STYLE §8): every card guessed this turn as a white row with a round tick
// (sage when it counts; struck through when unticked), the live "+7" in the team color, and
// Confirm. Nothing is final until Confirm.
import { IconCheck, IconX } from '@tabler/icons-vue'
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()

const team = computed(() => {
  const game = store.game
  return game?.turn ? { index: game.turn.team, name: game.teams[game.turn.team].name } : null
})
</script>

<template>
  <section v-if="team" class="screen">
    <h1 class="title">{{ t('review.title') }}</h1>
    <p class="title points" :class="`team-${team.index}`">
      {{ t('review.points', { team: team.name, count: store.reviewPoints }) }}
    </p>

    <template v-if="store.reviewCards.length > 0">
      <p class="panel small">{{ t('review.hint') }}</p>
      <ul class="cards">
        <li v-for="card in store.reviewCards" :key="card.id">
          <button
            type="button"
            class="review-card"
            :class="{ unticked: !card.counted }"
            :aria-pressed="card.counted"
            @click="store.toggleReviewCard(card.id)"
          >
            <span class="text">{{ card.text }}</span>
            <span class="tick" aria-hidden="true">
              <IconCheck v-if="card.counted" class="icon" />
              <IconX v-else class="icon" />
            </span>
            <span class="visually-hidden">
              {{ card.counted ? t('review.counted') : t('review.notCounted') }}
            </span>
          </button>
        </li>
      </ul>
    </template>
    <p v-else class="panel none">{{ t('review.none') }}</p>

    <div class="screen-actions sticky">
      <BaseButton variant="primary" @click="store.confirmReview()">
        {{ t('review.confirm') }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.points {
  color: var(--team-strong);
}

.cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

.review-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  width: 100%;
  min-height: var(--size-tap);
  padding: var(--space-xs) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-card);
  text-align: left;
}

.tick {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-tick);
  height: var(--size-tick);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-guessed);
  color: var(--color-on-strong);
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.unticked {
  color: var(--color-ink-muted);
}

.unticked .text {
  text-decoration: line-through;
}

.unticked .tick {
  background: var(--color-card);
  color: var(--color-ink-muted);
}

.none {
  text-align: center;
}
</style>
