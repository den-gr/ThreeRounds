<script setup lang="ts">
// One card in the review (GAMEPLAY §5.1, STYLE §8): a white row with the card and a round tick,
// sage when the card counts. A guessed card that was unticked is struck through; the card on
// screen at 0 (`optional`) starts unticked and shows an empty tick instead: not counted yet.
import { IconCheck, IconX } from '@tabler/icons-vue'
import type { ReviewCard } from '@/core/types'
import { t } from '@/i18n'

defineProps<{
  card: ReviewCard
  /** The card on screen when time ran out: counts only if the players tick it. */
  optional?: boolean
}>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="review-card"
    :class="{ unticked: !card.counted, optional }"
    :aria-pressed="card.counted"
    @click="emit('toggle')"
  >
    <span class="text">{{ card.text }}</span>
    <span class="tick" aria-hidden="true">
      <IconCheck v-if="card.counted" class="icon" />
      <IconX v-else-if="!optional" class="icon" />
    </span>
    <span class="visually-hidden">
      {{ card.counted ? t('review.counted') : t('review.notCounted') }}
    </span>
  </button>
</template>

<style scoped>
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

/* A guessed card taken back: grey and struck through. */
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

/* The card from 0, not ticked yet: plain text and an empty tick, ready to be ticked. */
.optional.unticked {
  color: var(--color-ink);
}

.optional.unticked .text {
  text-decoration: none;
}
</style>
