// Tests for the swipe rule of composables/useSwipeCard.ts: when a released drag counts (STYLE §5.2).
import { describe, expect, it } from 'vitest'
import { decideSwipe } from '@/composables/useSwipeCard'
import {
  COMMIT_DISTANCE_RATIO,
  COMMIT_SPEED_PX_PER_MS,
  FLICK_MIN_DISTANCE_PX,
} from '@/config/swipe.config'

const WIDTH = 300
const farEnough = WIDTH * COMMIT_DISTANCE_RATIO

describe('decideSwipe', () => {
  it('commits a slow drag past the distance threshold, in its direction', () => {
    expect(decideSwipe({ dx: farEnough, width: WIDTH, velocity: 0 })).toBe('guessed')
    expect(decideSwipe({ dx: -farEnough, width: WIDTH, velocity: 0 })).toBe('skip')
  })

  it('springs back a slow drag released early', () => {
    expect(decideSwipe({ dx: farEnough - 1, width: WIDTH, velocity: 0 })).toBeNull()
    expect(decideSwipe({ dx: 0, width: WIDTH, velocity: 0 })).toBeNull()
  })

  it('commits a short fast flick', () => {
    const flick = { dx: FLICK_MIN_DISTANCE_PX, width: WIDTH, velocity: COMMIT_SPEED_PX_PER_MS }
    expect(decideSwipe(flick)).toBe('guessed')
    expect(decideSwipe({ ...flick, dx: -flick.dx, velocity: -flick.velocity })).toBe('skip')
  })

  it('ignores a flick that is too short, or moving back towards the middle', () => {
    const fast = COMMIT_SPEED_PX_PER_MS * 2
    expect(decideSwipe({ dx: FLICK_MIN_DISTANCE_PX - 1, width: WIDTH, velocity: fast })).toBeNull()
    expect(decideSwipe({ dx: farEnough / 2, width: WIDTH, velocity: -fast })).toBeNull()
  })
})
