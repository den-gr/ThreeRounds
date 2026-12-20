<script setup lang="ts">
// The card pile (STYLE §5): the top card on two tilted cards. The top card is swiped
// (useSwipeCard): it follows the finger and the pile below rises, a stamp fades in, and on commit
// a copy of it flies off (FlyingCard) while the next one springs up (a guess also bursts into sage
// dots). After an Undo the card flies back in from the side it left. Face down during the 3-2-1 and
// while paused; the "back" slot shows something on it. In Practice, a hand can show how to swipe
// on the first card.
import { IconHandFinger } from '@tabler/icons-vue'
import { computed, ref } from 'vue'
import { useSwipeCard, type SwipeAction } from '@/composables/useSwipeCard'
import {
  BURST_MS,
  FLY_DISTANCE_RATIO,
  FLY_OUT_MS,
  FLY_ROTATE_DEG,
  NEXT_CARD_MS,
  NUDGE_MS,
  SPRING_BACK_MS,
} from '@/config/swipe.config'
import CardFace from './CardFace.vue'
import FlyingCard from './FlyingCard.vue'
import GuessBurst from './GuessBurst.vue'

const props = defineProps<{
  /** The card on top: a new id plays the "next card" animation. */
  cardId?: string
  text?: string
  packName?: string
  faceDown?: boolean
  /** Skip is refused on the last card (GAMEPLAY §4.3). */
  canSkip?: boolean
  /** Practice: a hand drags the card a little right, then left, in a loop (STYLE §5.4). */
  hint?: boolean
}>()
const emit = defineEmits<{ guessed: []; skip: [] }>()

/** A card that was just swiped: a copy of it flies off on top of the next one. */
interface LeavingCard {
  key: number
  action: SwipeAction
  text: string
  packName?: string
  fromX: number
}
const leaving = ref<LeavingCard[]>([])
const bursts = ref<number[]>([])
let nextKey = 0

function onCommit(action: SwipeAction, fromX: number): void {
  const key = nextKey++
  leaving.value.push({ key, action, text: props.text ?? '', packName: props.packName, fromX })
  setTimeout(() => (leaving.value = leaving.value.filter((card) => card.key !== key)), FLY_OUT_MS)
  if (action === 'guessed') {
    bursts.value.push(key)
    setTimeout(() => (bursts.value = bursts.value.filter((burst) => burst !== key)), BURST_MS)
    emit('guessed')
  } else {
    emit('skip')
  }
}

/** The card coming back after an Undo, and the side it comes from; it can't be swiped meanwhile. */
const returning = ref<SwipeAction | null>(null)
let returnTimer: ReturnType<typeof setTimeout> | undefined

const { offsetX, rotation, progress, dragging, nudging, fling, handlers } = useSwipeCard({
  enabled: () => !props.faceDown && props.text !== undefined && returning.value === null,
  canSkip: () => props.canSkip === true,
  onCommit,
})

/**
 * Undo: the card that just left comes back, from the side it flew to. The parent calls this right
 * after the store took the action back, before the screen is redrawn, so the returning card is
 * drawn with the right animation. Its flying copy, if still in the air, goes.
 */
function comeBack(action: SwipeAction): void {
  leaving.value = leaving.value.slice(0, -1)
  returning.value = action
  clearTimeout(returnTimer)
  returnTimer = setTimeout(() => (returning.value = null), FLY_OUT_MS)
}

/** Guessed / Skip from the buttons: the parent calls stack.fling('guessed'); Undo: comeBack. */
defineExpose({ fling, comeBack })

// The swipe timings come from swipe.config.ts; CSS reads them from these variables.
const TIMINGS = {
  '--fly-duration': `${FLY_OUT_MS}ms`,
  '--enter-duration': `${NEXT_CARD_MS}ms`,
  '--spring-duration': `${SPRING_BACK_MS}ms`,
  '--nudge-duration': `${NUDGE_MS}ms`,
  '--burst-duration': `${BURST_MS}ms`,
}
const stackStyle = computed(() => ({ ...TIMINGS, '--drag-progress': Math.abs(progress.value) }))
/** The hint stops as soon as a finger holds the card. */
const hinting = computed(() => props.hint === true && !props.faceDown && !dragging.value)
const topStyle = computed(() => {
  const direction = returning.value === 'guessed' ? 1 : -1
  return {
    transform: `translateX(${offsetX.value}px) rotate(${rotation.value}deg)`,
    // Where a returning card starts: off the side it flew to, as FlyingCard ends.
    '--return-from-x': `${direction * FLY_DISTANCE_RATIO * 100}%`,
    '--return-from-rotate': `${direction * FLY_ROTATE_DEG}deg`,
  }
})
</script>

<template>
  <div class="card-stack" :style="stackStyle">
    <div class="under under-1" aria-hidden="true" />
    <div class="under under-2" aria-hidden="true" />
    <div
      :key="faceDown ? 'back' : cardId"
      class="top"
      :class="{ 'face-down': faceDown, dragging, nudging, hinting, returning }"
      :style="topStyle"
      @pointerdown="handlers.onPointerDown"
      @pointermove="handlers.onPointerMove"
      @pointerup="handlers.onPointerUp"
      @pointercancel="handlers.onPointerCancel"
    >
      <slot v-if="faceDown" name="back" />
      <CardFace
        v-else
        :text="text ?? ''"
        :pack-name="packName"
        :guessed-level="Math.max(0, progress)"
        :skip-level="Math.max(0, -progress)"
        :hint="hinting"
      />
      <IconHandFinger v-if="hinting" class="hint-hand" aria-hidden="true" />
    </div>
    <!-- The "flying" class gives each copy the card's shape (see the styles below). -->
    <FlyingCard
      v-for="card in leaving"
      :key="card.key"
      class="flying"
      :action="card.action"
      :text="card.text"
      :pack-name="card.packName"
      :from-x="card.fromX"
    />
    <GuessBurst v-for="key in bursts" :key="key" />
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

/* Every card of the pile has the same shape. A flying copy is a FlyingCard: a parent's scoped
   styles also reach the outer element of a child component, so its shape is drawn here too, and
   FlyingCard only adds the flight. */
.under,
.top,
.flying {
  position: absolute;
  inset: 0;
  border: var(--border);
  border-radius: var(--radius-card);
}

.top,
.flying {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg) var(--space-lg) var(--space-xl);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
}

/* As the top card is dragged away, the card below straightens up and rises: it's next. */
.under-1 {
  background: var(--color-stack-1);
  transform: rotate(calc(var(--stack-1-rotate) * (1 - var(--drag-progress))))
    translateY(calc(var(--stack-1-offset) * (1 - var(--drag-progress))));
  transition: transform var(--spring-duration) var(--ease-spring);
}

.under-2 {
  background: var(--color-stack-2);
  transform: rotate(var(--stack-2-rotate)) translateY(var(--stack-2-offset));
}

.top {
  cursor: grab;
  touch-action: none; /* the card is dragged: no page scroll or zoom on it */
  user-select: none;
  -webkit-user-select: none;
  /* Released too early: springs back with a little bounce. A new card springs up from the pile. */
  transition: transform var(--spring-duration) var(--ease-spring);
  animation: card-enter var(--enter-duration) var(--ease-spring);
}

.top.dragging {
  cursor: grabbing;
  transition: none; /* follows the finger exactly */
}

.face-down {
  background: var(--color-stack-1);
  cursor: default;
}

/* The entrance stays first in the list, so adding or removing the shake never replays it. The
   shake moves `translate`, which adds to the card's transform instead of replacing it. */
.top.nudging {
  animation:
    card-enter var(--enter-duration) var(--ease-spring),
    nudge var(--nudge-duration) var(--ease-out);
}

/* Undo: the card flies back in from the side it left, the way it went. The entrance stays first
   again, so removing the class never replays it; the flight back, later in the list, wins while
   both move the card. */
.top.returning {
  animation:
    card-enter var(--enter-duration) var(--ease-spring),
    come-back var(--fly-duration) var(--ease-out);
}

/* Practice hint: the card leans right ("Guessed"), back, left ("Skip"), back. It moves `translate`
   and `rotate`, which add to the card's transform, so the entrance stays first and untouched. */
.top.hinting {
  animation:
    card-enter var(--enter-duration) var(--ease-spring),
    hint-drag var(--dur-hint) var(--ease-out) infinite;
}

.hint-hand {
  position: absolute;
  bottom: var(--space-xl);
  left: 50%;
  width: var(--hint-hand-size);
  height: var(--hint-hand-size);
  translate: -50% 0;
  color: var(--color-ink);
  pointer-events: none;
}

@keyframes card-enter {
  from {
    transform: scale(var(--card-enter-scale));
  }
  60% {
    transform: scale(var(--card-enter-overshoot));
  }
  to {
    transform: scale(1);
  }
}

@keyframes come-back {
  from {
    transform: translateX(var(--return-from-x)) rotate(var(--return-from-rotate));
  }
}

@keyframes nudge {
  25% {
    translate: calc(-1 * var(--nudge-distance)) 0;
  }
  75% {
    translate: var(--nudge-distance) 0;
  }
}

@keyframes hint-drag {
  0%,
  10%,
  45%,
  55%,
  90%,
  100% {
    translate: 0 0;
    rotate: 0deg;
  }
  30% {
    translate: var(--hint-distance) 0;
    rotate: var(--hint-rotate);
  }
  75% {
    translate: calc(-1 * var(--hint-distance)) 0;
    rotate: calc(-1 * var(--hint-rotate));
  }
}

/* Reduce motion (STYLE §6): no bounces (FlyingCard fades instead of flying). Swiping still works. */
@media (prefers-reduced-motion: reduce) {
  .top,
  .top.nudging,
  .top.hinting,
  .under-1 {
    transition: none;
    animation: none;
  }

  /* The returning card fades in instead of flying. */
  .top.returning {
    animation: fade-in var(--fly-duration) linear;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
</style>
