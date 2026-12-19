<script setup lang="ts">
// A copy of a card just swiped (STYLE §5.2): it flies off from where the finger let it go, tilting,
// with its stamp slamming in. CardStack draws its card shape and removes it after the flight
// (its duration comes from CardStack's --fly-duration).
import { computed } from 'vue'
import type { SwipeAction } from '@/composables/useSwipeCard'
import { FLY_DISTANCE_RATIO, FLY_ROTATE_DEG, PX_PER_DEGREE } from '@/config/swipe.config'
import CardFace from './CardFace.vue'

const props = defineProps<{
  action: SwipeAction
  text: string
  packName?: string
  /** How far the card was dragged when it was let go, px (0 for a button or a key). */
  fromX: number
}>()

/** Where the flight starts (the card as the finger left it) and ends (off the screen's side). */
const flightStyle = computed(() => {
  const direction = props.action === 'guessed' ? 1 : -1
  return {
    '--from-x': `${props.fromX}px`,
    '--from-rotate': `${props.fromX / PX_PER_DEGREE}deg`,
    '--to-x': `${direction * FLY_DISTANCE_RATIO * 100}%`,
    '--to-rotate': `${direction * FLY_ROTATE_DEG}deg`,
  }
})
</script>

<template>
  <div class="flight" :style="flightStyle" aria-hidden="true">
    <CardFace :text="text" :pack-name="packName" :slam="action" />
  </div>
</template>

<style scoped>
.flight {
  pointer-events: none;
  animation: fly var(--fly-duration) var(--ease-out) forwards;
}

@keyframes fly {
  from {
    transform: translateX(var(--from-x)) rotate(var(--from-rotate));
  }
  to {
    transform: translateX(var(--to-x)) rotate(var(--to-rotate));
  }
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

/* Reduce motion (STYLE §6): no flight, a quick fade instead. */
@media (prefers-reduced-motion: reduce) {
  .flight {
    animation: fade-out var(--fly-duration) linear forwards;
  }
}
</style>
