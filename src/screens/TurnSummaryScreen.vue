<script setup lang="ts">
// Review (GAMEPLAY §5.1, STYLE §8): every card guessed this turn as a row with a round tick, the
// live "+7" in the team color, and Confirm. Below them, the card on screen when time ran out,
// unticked: the team ticks it only if they guessed it before 0. Nothing is final until Confirm.
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import ReviewCardRow from '@/components/ReviewCardRow.vue'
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
          <ReviewCardRow :card="card" @toggle="store.toggleReviewCard(card.id)" />
        </li>
      </ul>
    </template>
    <p v-else class="panel none">{{ t('review.none') }}</p>

    <!-- The card on screen at 0: maybe guessed just in time, but not swiped (GAMEPLAY §5.1). -->
    <div v-if="store.timeUpCard" class="time-up">
      <p class="panel small">{{ t('review.timeUp') }}</p>
      <ReviewCardRow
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
</style>
