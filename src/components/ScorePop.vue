<script setup lang="ts">
// Wraps the team pill on Play (STYLE §6): each time a card is guessed, a "+1" floats up from the
// pill in the team color and the pill gives a small bump. The default slot is the pill.
import { ref, watch } from 'vue'
import { SCORE_POP_MS } from '@/config/swipe.config'
import type { TeamIndex } from '@/core/types'
import { t } from '@/i18n'

const props = defineProps<{
  team: TeamIndex
  /** Cards guessed so far this turn. A pop plays each time it goes up. */
  count: number
}>()

/** The "+1"s in the air, each with its own key (a count can repeat after an Undo). */
const pops = ref<number[]>([])
let nextPop = 0
/** Changes on every guess: re-creating the pill restarts its bump. */
const bumps = ref(0)

// Only a guess pops: an Undo lowers the count quietly.
watch(
  () => props.count,
  (count, before) => {
    if (count <= before) return
    bumps.value++
    const key = nextPop++
    pops.value.push(key)
    setTimeout(() => (pops.value = pops.value.filter((pop) => pop !== key)), SCORE_POP_MS)
  },
)
</script>

<template>
  <span
    class="score-pop"
    :class="`team-${team}`"
    :style="{ '--pop-duration': `${SCORE_POP_MS}ms` }"
  >
    <span :key="bumps" class="pill" :class="{ bump: bumps > 0 }"><slot /></span>
    <span v-for="pop in pops" :key="pop" class="pop" aria-hidden="true">{{
      t('turn.plusOne')
    }}</span>
  </span>
</template>

<style scoped>
.score-pop {
  position: relative;
  display: inline-flex;
  min-width: 0;
}

.pill {
  display: inline-flex;
  min-width: 0;
}

.bump {
  animation: bump var(--dur-base) var(--ease-spring);
}

/* Large text (title size) on paper: both team colors reach 4.5:1. */
.pop {
  position: absolute;
  top: 0;
  left: 100%;
  padding-left: var(--space-sm);
  color: var(--team-strong);
  font-size: var(--font-title);
  line-height: var(--line-height-card);
  pointer-events: none;
  animation: pop var(--pop-duration) var(--ease-out) forwards;
}

@keyframes bump {
  50% {
    transform: scale(var(--pill-bump-scale));
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(0) scale(var(--card-enter-scale));
  }
  20% {
    opacity: 1;
    transform: translateY(0) scale(var(--pill-bump-scale));
  }
  60% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateY(calc(-1 * var(--score-pop-rise))) scale(1);
  }
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bump {
    animation: none;
  }

  .pop {
    animation-name: fade-out;
  }
}
</style>
