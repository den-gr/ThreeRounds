// Swipe on the top card (STYLE §5.2) with Pointer Events: the card follows the finger, then on
// release it either commits (right = Guessed, left = Skip) or springs back. Buttons and the ← / →
// keys use the same path (fling), so every action looks and counts the same.
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  BLOCKED_DRAG_RESISTANCE,
  COMMIT_DISTANCE_RATIO,
  COMMIT_SPEED_PX_PER_MS,
  DIRECTION_LOCK_PX,
  FLICK_MIN_DISTANCE_PX,
  NEXT_CARD_MS,
  NUDGE_MS,
  PX_PER_DEGREE,
  VELOCITY_WINDOW_MS,
} from '@/config/swipe.config'

export type SwipeAction = 'guessed' | 'skip'

export interface SwipeRelease {
  /** How far the card was dragged, px (right is positive). */
  dx: number
  /** The card's width, px. */
  width: number
  /** Sideways speed at release, px per ms (right is positive). */
  velocity: number
}

/** Pure rule for a released drag: far enough, or flicked fast enough, in the same direction. */
export function decideSwipe({ dx, width, velocity }: SwipeRelease): SwipeAction | null {
  const farEnough = Math.abs(dx) >= width * COMMIT_DISTANCE_RATIO
  const flicked =
    Math.abs(velocity) >= COMMIT_SPEED_PX_PER_MS &&
    Math.sign(velocity) === Math.sign(dx) &&
    Math.abs(dx) >= FLICK_MIN_DISTANCE_PX
  if (!farEnough && !flicked) return null
  return dx > 0 ? 'guessed' : 'skip'
}

interface Sample {
  x: number
  time: number
}

export interface SwipeOptions {
  /** False during the 3-2-1, or while the card is face down. */
  enabled: () => boolean
  /** False on the last card: a left swipe springs back (GAMEPLAY §4.3). */
  canSkip: () => boolean
  /** Called the moment a swipe commits, with where the card was, for the flight. */
  onCommit: (action: SwipeAction, fromX: number) => void
}

export function useSwipeCard(options: SwipeOptions) {
  /** How far the card is dragged right (positive) or left, px. */
  const offsetX = ref(0)
  const dragging = ref(false)
  /** True for a moment when Skip is refused on the last card: the card shakes "no". */
  const nudging = ref(false)
  let width = 1
  let locked = false
  let pointerId: number | null = null
  let start: Sample = { x: 0, time: 0 }
  let startY = 0
  /** 'pending' = not yet known whether this drag is sideways; 'ignored' = vertical, does nothing. */
  let mode: 'pending' | 'drag' | 'ignored' = 'pending'
  let samples: Sample[] = []
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined

  const rotation = computed(() => offsetX.value / PX_PER_DEGREE)
  /** -1 … 1: how close the drag is to committing (left / right). Fades the stamps in. */
  const progress = computed(() =>
    Math.max(-1, Math.min(1, offsetX.value / (width * COMMIT_DISTANCE_RATIO))),
  )

  function reset(): void {
    pointerId = null
    dragging.value = false
    offsetX.value = 0
  }

  function nudge(): void {
    clearTimeout(nudgeTimer)
    nudging.value = false
    // Next frame, so the shake restarts even if it was already running.
    requestAnimationFrame(() => {
      nudging.value = true
      nudgeTimer = setTimeout(() => (nudging.value = false), NUDGE_MS)
    })
  }

  function commit(action: SwipeAction): void {
    locked = true
    options.onCommit(action, offsetX.value)
    reset()
    setTimeout(() => (locked = false), NEXT_CARD_MS)
  }

  /** Guessed / Skip from a button or a key: the card flies off as if swiped. */
  function fling(action: SwipeAction): void {
    if (locked || dragging.value || !options.enabled()) return
    if (action === 'skip' && !options.canSkip()) {
      nudge()
      return
    }
    commit(action)
  }

  function onPointerDown(event: PointerEvent): void {
    if (locked || pointerId !== null || !options.enabled() || event.button > 0) return
    const card = event.currentTarget as HTMLElement
    width = card.offsetWidth || 1
    pointerId = event.pointerId
    card.setPointerCapture(event.pointerId)
    start = { x: event.clientX, time: event.timeStamp }
    startY = event.clientY
    mode = 'pending'
    samples = [start]
  }

  function onPointerMove(event: PointerEvent): void {
    if (event.pointerId !== pointerId || mode === 'ignored') return
    const dx = event.clientX - start.x
    const dy = event.clientY - startY
    if (mode === 'pending') {
      if (Math.hypot(dx, dy) < DIRECTION_LOCK_PX) return
      // Mostly vertical: a shaky hand while miming, or a scroll attempt. Never a swipe.
      if (Math.abs(dy) > Math.abs(dx)) {
        mode = 'ignored'
        return
      }
      mode = 'drag'
      dragging.value = true
    }
    const blocked = dx < 0 && !options.canSkip()
    offsetX.value = blocked ? dx * BLOCKED_DRAG_RESISTANCE : dx
    samples.push({ x: event.clientX, time: event.timeStamp })
    samples = samples.filter((sample) => event.timeStamp - sample.time <= VELOCITY_WINDOW_MS)
  }

  function speed(): number {
    const first = samples[0]
    const last = samples[samples.length - 1]
    if (!first || !last || last.time === first.time) return 0
    return (last.x - first.x) / (last.time - first.time)
  }

  function onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== pointerId) return
    const action =
      mode === 'drag' ? decideSwipe({ dx: offsetX.value, width, velocity: speed() }) : null
    if (action === 'skip' && !options.canSkip()) {
      reset()
      return
    }
    if (action && options.enabled()) commit(action)
    else reset()
  }

  function onPointerCancel(event: PointerEvent): void {
    if (event.pointerId === pointerId) reset()
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.repeat || event.target instanceof HTMLInputElement) return
    if (event.key === 'ArrowRight') fling('guessed')
    else if (event.key === 'ArrowLeft') fling('skip')
  }

  onMounted(() => window.addEventListener('keydown', onKeyDown))
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    clearTimeout(nudgeTimer)
  })

  return {
    offsetX,
    rotation,
    progress,
    dragging,
    nudging,
    fling,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
