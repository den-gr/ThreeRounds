// Randomness helpers. The random source is always passed in (never Math.random here),
// so tests can use a seeded source and get the same "random" result every run.
import type { Rng } from './types.ts'

/** A whole number from 0 up to maxExclusive - 1. */
export function randomInt(maxExclusive: number, rng: Rng): number {
  return Math.floor(rng() * maxExclusive)
}

/** Returns a shuffled copy (Fisher–Yates: every order is equally likely). The input is not changed. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, rng)
    // Both indexes are inside the array, so the values exist.
    const temp = result[i] as T
    result[i] = result[j] as T
    result[j] = temp
  }
  return result
}
