<script setup lang="ts">
// Undo (GAMEPLAY §4.3, STYLE §5.1): a quiet round button under the timer that takes back the last
// Guessed or Skip. It appears after each action and goes when its time is up; a thin ring around it
// empties meanwhile. Its place is kept when it's hidden, so nothing around it moves.
import { IconArrowBackUp } from '@tabler/icons-vue'
import { computed } from 'vue'
import type { TurnAction } from '@/core/types'
import { t } from '@/i18n'

const props = defineProps<{
  /** The action Undo would take back (its kind and when it happened); none: hidden. */
  last?: { action: TurnAction; at: number } | null
  /** How long an action can be undone: the ring empties in this time. */
  windowMs: number
}>()
const emit = defineEmits<{ undo: [] }>()

// Drawing coordinates, as in TimerRing: the drawing scales to --size-undo, and the ring with it.
// pathLength = 100 lets the ring be emptied in percent.
const VIEW = 36
const RING_WIDTH = 2
const CENTER = VIEW / 2
const RADIUS = CENTER - RING_WIDTH / 2
const FULL = 100

/**
 * The ring empties with a CSS animation; started "in the past" by the time already gone, so it is
 * right even if the button appears late. A new action gives a new button (keyed by its time).
 */
const ringStyle = computed(() => ({
  '--undo-window': `${props.windowMs}ms`,
  '--undo-elapsed': `${props.last ? -Math.max(0, Date.now() - props.last.at) : 0}ms`,
}))
</script>

<template>
  <span class="undo-slot">
    <Transition name="undo">
      <button
        v-if="last"
        :key="last.at"
        type="button"
        class="undo"
        :style="ringStyle"
        :aria-label="t(last.action === 'guessed' ? 'turn.undoGuessed' : 'turn.undoSkip')"
        @click="emit('undo')"
      >
        <!-- The white disk and its rings are one drawing, so they always share their centre and
             stay round, whatever the shape of the box around them. -->
        <svg class="drawing" :viewBox="`0 0 ${VIEW} ${VIEW}`" aria-hidden="true">
          <circle class="disk" :cx="CENTER" :cy="CENTER" :r="CENTER" />
          <circle class="track" :cx="CENTER" :cy="CENTER" :r="RADIUS" :stroke-width="RING_WIDTH" />
          <circle
            class="ring"
            :cx="CENTER"
            :cy="CENTER"
            :r="RADIUS"
            :stroke-width="RING_WIDTH"
            :pathLength="FULL"
            :stroke-dasharray="FULL"
            :transform="`rotate(-90 ${CENTER} ${CENTER})`"
          />
        </svg>
        <IconArrowBackUp class="icon" aria-hidden="true" />
      </button>
    </Transition>
  </span>
</template>

<style scoped>
/* Always there, so the row keeps its shape whether the button shows or not. */
.undo-slot {
  position: relative;
  flex-shrink: 0;
  width: var(--size-undo);
  height: var(--size-undo);
}

/* The box is invisible: the drawing inside is the button's look. */
.undo {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-out);
}

/* Small enough to stay quiet, but a full tap target for a finger. */
.undo::before {
  position: absolute;
  inset: min(0px, calc((var(--size-undo) - var(--size-tap)) / 2));
  content: '';
}

/* Pressed: moves down like the other round buttons. */
.undo:active {
  transform: translateY(var(--press-offset));
}

.undo:focus-visible {
  outline: var(--border-width) dashed var(--color-ink);
  outline-offset: var(--space-xs);
}

.drawing {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.disk {
  fill: var(--color-card);
}

/* The empty part of the ring, as on the timer: it gives the white disk an edge on the paper. */
.track {
  fill: none;
  stroke: var(--color-track);
}

.ring {
  fill: none;
  stroke: var(--color-ink-muted);
  stroke-linecap: round;
  animation: drain var(--undo-window) linear var(--undo-elapsed) forwards;
}

/* Over the drawing; sized from the button, so it grows with it. */
.icon {
  position: relative;
  width: var(--undo-icon-ratio);
  height: var(--undo-icon-ratio);
}

@keyframes drain {
  from {
    stroke-dashoffset: 0;
  }
  to {
    stroke-dashoffset: 100;
  }
}

/* It pops in a little, so the eye catches it after an action, and fades out. */
.undo-enter-active,
.undo-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-out),
    scale var(--dur-base) var(--ease-spring);
}

.undo-enter-from {
  opacity: 0;
  scale: var(--undo-enter-scale);
}

.undo-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .undo-enter-from {
    scale: 1;
  }
}
</style>
