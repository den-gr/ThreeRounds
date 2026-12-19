<script setup lang="ts">
// Timer (STYLE §5.1): a white circle with a ring in the team's color that empties as time runs
// out, and the seconds inside. In the last seconds both turn danger red and the number beats
// (GAMEPLAY §4.3).
import { computed } from 'vue'
import type { TeamIndex } from '@/core/types'
import { t } from '@/i18n'

const props = defineProps<{
  team: TeamIndex
  seconds: number
  /** Part of the turn left, from 1 (full) to 0. */
  fraction: number
  warning: boolean
}>()

// Drawing coordinates: the circle scales to --size-timer, and the ring with it (about 3px wide
// at the default size). pathLength = 100 lets the ring be emptied in percent.
const VIEW = 36
const RING_WIDTH = 2
const CENTER = VIEW / 2
const RADIUS = CENTER - RING_WIDTH / 2
const FULL = 100

const emptied = computed(() => FULL * (1 - Math.min(1, Math.max(0, props.fraction))))
</script>

<template>
  <span
    class="timer-ring"
    :class="[`team-${team}`, { warning }]"
    role="timer"
    :aria-label="t('turn.timeLeft', { count: seconds })"
  >
    <svg :viewBox="`0 0 ${VIEW} ${VIEW}`" aria-hidden="true">
      <circle class="track" :cx="CENTER" :cy="CENTER" :r="RADIUS" :stroke-width="RING_WIDTH" />
      <circle
        class="ring"
        :cx="CENTER"
        :cy="CENTER"
        :r="RADIUS"
        :stroke-width="RING_WIDTH"
        :pathLength="FULL"
        :stroke-dasharray="FULL"
        :stroke-dashoffset="emptied"
        :transform="`rotate(-90 ${CENTER} ${CENTER})`"
      />
    </svg>
    <!-- A new element each second, so the beat of the last seconds restarts every time. -->
    <span :key="seconds" class="seconds" aria-hidden="true">{{ seconds }}</span>
  </span>
</template>

<style scoped>
.timer-ring {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-timer);
  height: var(--size-timer);
  font-size: var(--font-timer);
}

svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.track {
  fill: var(--color-card);
  stroke: var(--color-track);
}

.ring {
  fill: none;
  stroke: var(--team-strong);
  stroke-linecap: round;
}

.seconds {
  position: relative;
  display: inline-block; /* so it can scale */
}

.warning .ring {
  stroke: var(--color-danger);
}

.warning .seconds {
  color: var(--color-danger);
  animation: beat var(--dur-pulse) var(--ease-out);
}

/* The last seconds: the number gives a gentle beat each second (STYLE §6). */
@keyframes beat {
  30% {
    transform: scale(var(--timer-pulse-scale));
  }
}

@media (prefers-reduced-motion: reduce) {
  .warning .seconds {
    animation: none;
  }
}
</style>
