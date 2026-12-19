<script setup lang="ts">
// The card pile (STYLE §5.1): the white top card on two tilted cards (lilac, blush), with the card
// word and its pack. Face down (lilac back) during the 3-2-1 and while paused, so nobody gets a
// free look; the "back" slot shows something on it. The swipe is added in M4 (useSwipeCard).
import FitText from './FitText.vue'

defineProps<{ text?: string; packName?: string; faceDown?: boolean }>()
</script>

<template>
  <div class="card-stack">
    <div class="under under-1" aria-hidden="true" />
    <div class="under under-2" aria-hidden="true" />
    <div class="top" :class="{ 'face-down': faceDown }">
      <slot v-if="faceDown" name="back" />
      <template v-else>
        <FitText :text="text ?? ''" />
        <p v-if="packName" class="pack-name">{{ packName }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* The side margin keeps the card well away from the screen edges, so a swipe starts on the card
   and not on the browser's edge swipe (STYLE §5.3), and the tilted cards underneath stay inside. */
.card-stack {
  position: relative;
  flex: 1;
  margin: var(--space-md) var(--space-edge);
}

.under,
.top {
  position: absolute;
  inset: 0;
  border: var(--border);
  border-radius: var(--radius-card);
}

.under-1 {
  background: var(--color-stack-1);
  transform: rotate(var(--stack-1-rotate)) translateY(var(--stack-1-offset));
}

.under-2 {
  background: var(--color-stack-2);
  transform: rotate(var(--stack-2-rotate)) translateY(var(--stack-2-offset));
}

.top {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg) var(--space-lg) var(--space-xl);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
  touch-action: none; /* from M4 the card is dragged: no page scroll or zoom on it */
  user-select: none;
}

.face-down {
  background: var(--color-stack-1);
}

.pack-name {
  position: absolute;
  right: 0;
  bottom: var(--space-md);
  left: 0;
  color: var(--color-ink-muted);
  font-size: var(--font-small);
  text-align: center;
}
</style>
