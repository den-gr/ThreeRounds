<script setup lang="ts">
// A short burst of small sage dots when a card is guessed (STYLE §6). Directions are spread round
// the circle with a little randomness, so no two bursts look the same. Decoration only: hidden
// from screen readers, and not shown with Reduce motion.
import {
  BURST_DOT_COUNT,
  BURST_MAX_DISTANCE_PX,
  BURST_MIN_DISTANCE_PX,
} from '@/config/swipe.config'

const FULL_TURN = 2 * Math.PI
const slice = FULL_TURN / BURST_DOT_COUNT

const dots = Array.from({ length: BURST_DOT_COUNT }, (_, i) => {
  const angle = i * slice + Math.random() * slice
  const distance =
    BURST_MIN_DISTANCE_PX + Math.random() * (BURST_MAX_DISTANCE_PX - BURST_MIN_DISTANCE_PX)
  return { x: `${Math.cos(angle) * distance}px`, y: `${Math.sin(angle) * distance}px` }
})
</script>

<template>
  <span class="burst" aria-hidden="true">
    <span v-for="(dot, i) in dots" :key="i" class="dot" :style="{ '--x': dot.x, '--y': dot.y }" />
  </span>
</template>

<style scoped>
/* A point on the side the guessed card flies to (right); the dots fly out from it. */
.burst {
  position: absolute;
  top: 50%;
  left: var(--burst-origin-x);
  z-index: 1;
  pointer-events: none;
}

/* Filled sage dots, and every other one a sage ring, like the app's outlines. */
.dot {
  --size: var(--burst-dot-size);
  position: absolute;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2);
  border-radius: var(--radius-pill);
  background: var(--color-guessed);
  animation: burst var(--burst-duration) var(--ease-out) forwards;
}

.dot:nth-child(odd) {
  --size: calc(var(--burst-dot-size) * var(--burst-dot-small));
}

.dot:nth-child(3n) {
  border: var(--stamp-border-width) solid var(--color-guessed);
  background: transparent;
}

/* Pops out, stays bright while it travels, then shrinks and fades at the end. */
@keyframes burst {
  from {
    opacity: 1;
    transform: translate(0, 0) scale(var(--burst-end-scale));
  }
  15% {
    opacity: 1;
    transform: translate(
        calc(var(--x) * var(--burst-early-travel)),
        calc(var(--y) * var(--burst-early-travel))
      )
      scale(var(--burst-pop-scale));
  }
  60% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate(var(--x), var(--y)) scale(var(--burst-end-scale));
  }
}

@media (prefers-reduced-motion: reduce) {
  .burst {
    display: none;
  }
}
</style>
