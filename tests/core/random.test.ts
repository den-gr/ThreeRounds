// Tests for core/random.ts: shuffling and random whole numbers.
import { describe, expect, it } from 'vitest'
import { randomInt, shuffle } from '@/core/random'
import { seededRng } from './helpers'

describe('randomInt', () => {
  it('stays between 0 and max - 1', () => {
    const rng = seededRng()
    for (let i = 0; i < 1000; i++) {
      const n = randomInt(3, rng)
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(3)
    }
  })

  it('uses the edges of the random source correctly', () => {
    expect(randomInt(2, () => 0)).toBe(0)
    expect(randomInt(2, () => 0.999999)).toBe(1)
  })
})

describe('shuffle', () => {
  const items = Array.from({ length: 20 }, (_, i) => i)

  it('keeps exactly the same items', () => {
    const result = shuffle(items, seededRng())
    expect(result).toHaveLength(items.length)
    expect([...result].sort((a, b) => a - b)).toEqual(items)
  })

  it('does not change the input', () => {
    const copy = [...items]
    shuffle(items, seededRng())
    expect(items).toEqual(copy)
  })

  it('gives the same order for the same seed, and a different order for another seed', () => {
    expect(shuffle(items, seededRng(1))).toEqual(shuffle(items, seededRng(1)))
    expect(shuffle(items, seededRng(1))).not.toEqual(shuffle(items, seededRng(2)))
  })

  it('works on empty and one-item lists', () => {
    expect(shuffle([], seededRng())).toEqual([])
    expect(shuffle(['a'], seededRng())).toEqual(['a'])
  })
})
