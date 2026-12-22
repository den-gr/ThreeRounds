<script setup lang="ts">
// Review (GAMEPLAY §5.1, STYLE §8): every card guessed this turn as a row with a round tick, the
// live "+7" in the team color, and Confirm. Below them, the card on screen when time ran out,
// face down so nobody reads it by accident: the clue-giver taps to see it, and ticks it only if the
// team guessed it before 0. Nothing is final until Confirm.
import { IconEye } from '@tabler/icons-vue'
import { computed, ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import ReviewCardRow from '@/components/ReviewCardRow.vue'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()

/** The card on screen at 0 was turned over. Not saved: after a reload it is face down again. */
const revealed = ref(false)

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
          <ReviewCardRow :card="card" @toggle="store.toggleReviewCard(card.id)" />
        </li>
      </ul>
    </template>
    <p v-else class="panel none">{{ t('review.none') }}</p>

    <!-- The card on screen at 0: maybe guessed just in time, but not swiped (GAMEPLAY §5.1). -->
    <div v-if="store.timeUpCard" class="time-up">
      <p class="panel small">{{ t('review.timeUp') }}</p>
      <button
        v-if="!revealed && !store.timeUpCard.counted"
        type="button"
        class="face-down"
        @click="revealed = true"
      >
        <IconEye class="icon" aria-hidden="true" />
        {{ t('review.reveal') }}
      </button>
      <ReviewCardRow
        v-else
        :card="store.timeUpCard"
        optional
        @toggle="store.toggleReviewCard(store.timeUpCard.id)"
      />
    </div>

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

.none {
  text-align: center;
}

.time-up {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

/* The size of a review row, in the lilac of a card's back. */
.face-down {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  width: 100%;
  min-height: var(--size-tap);
  padding: var(--space-xs) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-stack-1);
}

.icon {
  flex-shrink: 0;
  width: var(--size-icon);
  height: var(--size-icon);
}
</style>
