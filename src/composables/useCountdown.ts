// Live clock for a turn (TECHNICAL §7.2): the 3-2-1 number and the seconds left, always computed
// from the turn's saved timestamps (never a counter that phones could freeze), and a call at 0.
// Its `now` ticks with the clock, for anything else that depends on the time (the Undo button).
import { computed, onMounted, onUnmounted, readonly, ref, watch } from 'vue'
import { CLOCK_TICK_MS, FINAL_SECONDS, MS_PER_SECOND } from '@/config/game.config'
import { timeLeftMs } from '@/core/engine'
import type { TurnState } from '@/core/types'

/**
 * @param getTurn returns the turn to follow (it changes as the game moves on)
 * @param onTimeUp called once the timer has reached 0 (again on every tick until the turn ends)
 */
export function useCountdown(getTurn: () => TurnState | null | undefined, onTimeUp?: () => void) {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    timer = setInterval(() => (now.value = Date.now()), CLOCK_TICK_MS)
  })
  onUnmounted(() => clearInterval(timer))

  /** 3, 2, 1 during the countdown before the turn, then 0. */
  const countdown = computed(() => {
    const turn = getTurn()
    if (!turn || turn.remainingMs !== null) return 0
    return Math.max(0, Math.ceil((turn.countdownEndsAt - now.value) / MS_PER_SECOND))
  })

  /** Whole seconds left, rounded up: 0 appears only when the time is really over. */
  const secondsLeft = computed(() => {
    const turn = getTurn()
    return turn ? Math.ceil(timeLeftMs(turn, now.value) / MS_PER_SECOND) : 0
  })

  /** Part of the turn left, from 1 (full) to 0: how full the timer ring is. */
  const fractionLeft = computed(() => {
    const turn = getTurn()
    return turn && turn.durationMs > 0 ? timeLeftMs(turn, now.value) / turn.durationMs : 0
  })

  /** The last seconds of the turn: the timer turns red (GAMEPLAY §4.3). */
  const finalSeconds = computed(() => countdown.value === 0 && secondsLeft.value <= FINAL_SECONDS)

  if (onTimeUp) {
    watch(now, (time) => {
      const turn = getTurn()
      if (turn && turn.remainingMs === null && time >= turn.endsAt) onTimeUp()
    })
  }

  return { countdown, secondsLeft, fractionLeft, finalSeconds, now: readonly(now) }
}
