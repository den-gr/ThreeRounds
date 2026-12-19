<script setup lang="ts">
// One card's face (STYLE §5): the word as big as it fits, its pack, and the Guessed / Skip stamps.
// While dragging, a stamp fades in with the drag; on a card flying away it slams in at full size.
import type { SwipeAction } from '@/composables/useSwipeCard'
import { t } from '@/i18n'
import FitText from './FitText.vue'

const props = defineProps<{
  text: string
  packName?: string
  /** 0 … 1: how far the card is dragged towards Guessed (right) / Skip (left). */
  guessedLevel?: number
  skipLevel?: number
  /** A committed card: this stamp lands at full size. */
  slam?: SwipeAction
  /** Practice hint: the stamps come and go with the card's hint movement (STYLE §5.4). */
  hint?: boolean
}>()

const level = (action: SwipeAction, dragLevel: number | undefined) =>
  props.slam === action ? 1 : (dragLevel ?? 0)
</script>

<template>
  <FitText :text="text" />
  <p v-if="packName" class="pack-name">{{ packName }}</p>
  <!-- The stamp that shows on the left when dragged right is Guessed, as in the swipe direction. -->
  <span
    class="stamp guessed"
    :class="{ slam: slam === 'guessed', hint }"
    :style="{ '--level': level('guessed', guessedLevel) }"
    aria-hidden="true"
  >
    {{ t('turn.guessed') }}
  </span>
  <span
    class="stamp skip"
    :class="{ slam: slam === 'skip', hint }"
    :style="{ '--level': level('skip', skipLevel) }"
    aria-hidden="true"
  >
    {{ t('turn.skip') }}
  </span>
</template>

<style scoped>
.pack-name {
  position: absolute;
  right: 0;
  bottom: var(--space-md);
  left: 0;
  color: var(--color-ink-muted);
  font-size: var(--font-small);
  text-align: center;
}

/* Large text (≥ 24px), so 3:1 is enough: sage on white and ink on rose both pass. */
.stamp {
  position: absolute;
  top: var(--space-lg);
  padding: 0 var(--space-md);
  border: var(--stamp-border-width) solid;
  border-radius: var(--radius-button);
  font-size: var(--font-title);
  line-height: var(--line-height);
  opacity: var(--level);
  transform: rotate(var(--tilt))
    scale(calc(var(--stamp-grow) - (var(--stamp-grow) - 1) * var(--level)));
  pointer-events: none;
}

.guessed {
  --tilt: calc(-1 * var(--stamp-rotate));
  left: var(--space-md);
  border-color: var(--color-guessed);
  background: var(--color-card);
  color: var(--color-guessed);
}

.skip {
  --tilt: var(--stamp-rotate);
  right: var(--space-md);
  border-color: var(--color-ink);
  background: var(--color-skip);
  color: var(--color-ink);
}

.slam {
  animation: stamp-slam var(--dur-base) var(--ease-spring) both;
}

@keyframes stamp-slam {
  from {
    transform: rotate(var(--tilt)) scale(var(--stamp-slam-scale));
  }
  to {
    transform: rotate(var(--tilt)) scale(1);
  }
}

/* In step with the card's hint-drag (CardStack): Guessed shows while it leans right, Skip while it
   leans left. */
.guessed.hint {
  animation: hint-guessed var(--dur-hint) var(--ease-out) infinite;
}

.skip.hint {
  animation: hint-skip var(--dur-hint) var(--ease-out) infinite;
}

@keyframes hint-guessed {
  0%,
  10%,
  45%,
  100% {
    opacity: 0;
  }
  30% {
    opacity: 1;
    transform: rotate(var(--tilt)) scale(1);
  }
}

@keyframes hint-skip {
  0%,
  55%,
  90%,
  100% {
    opacity: 0;
  }
  75% {
    opacity: 1;
    transform: rotate(var(--tilt)) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .slam,
  .hint {
    animation: none;
  }
}
</style>
