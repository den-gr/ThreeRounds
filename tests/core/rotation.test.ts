// Tests for core/rotation.ts: teams alternate and players rotate, also with uneven teams.
import { describe, expect, it } from 'vitest'
import { nextPlayerNumber, otherTeam, rotateAfterTurn, type Rotation } from '@/core/rotation'
import type { Team } from '@/core/types'

const teams = (a: number, b: number): [Team, Team] => [
  { name: 'Team A', playerCount: a },
  { name: 'Team B', playerCount: b },
]

/** "A1 B1 A2 …": who describes in each of the next `turns` turns. */
function order(start: Rotation, t: [Team, Team], turns: number): string[] {
  const result: string[] = []
  let rotation = start
  for (let i = 0; i < turns; i++) {
    const team = rotation.currentTeam
    result.push(`${team === 0 ? 'A' : 'B'}${rotation.nextPlayer[team]}`)
    rotation = rotateAfterTurn(rotation, t)
  }
  return result
}

describe('otherTeam and nextPlayerNumber', () => {
  it('switches between the two teams', () => {
    expect(otherTeam(0)).toBe(1)
    expect(otherTeam(1)).toBe(0)
  })

  it('goes to the next player and wraps back to player 1', () => {
    expect(nextPlayerNumber(1, 3)).toBe(2)
    expect(nextPlayerNumber(3, 3)).toBe(1)
  })
})

describe('rotateAfterTurn', () => {
  it('alternates teams and rotates players in each team', () => {
    const start: Rotation = { currentTeam: 0, nextPlayer: [1, 1] }
    expect(order(start, teams(2, 2), 6)).toEqual(['A1', 'B1', 'A2', 'B2', 'A1', 'B1'])
  })

  it('handles uneven teams: the smaller team simply describes more often', () => {
    const start: Rotation = { currentTeam: 0, nextPlayer: [1, 1] }
    expect(order(start, teams(4, 3), 10)).toEqual([
      'A1',
      'B1',
      'A2',
      'B2',
      'A3',
      'B3',
      'A4',
      'B1',
      'A1',
      'B2',
    ])
  })

  it('works when Team B starts', () => {
    const start: Rotation = { currentTeam: 1, nextPlayer: [1, 1] }
    expect(order(start, teams(2, 3), 4)).toEqual(['B1', 'A1', 'B2', 'A2'])
  })

  it('does not change the rotation it was given', () => {
    const start: Rotation = { currentTeam: 0, nextPlayer: [1, 1] }
    rotateAfterTurn(start, teams(2, 2))
    expect(start).toEqual({ currentTeam: 0, nextPlayer: [1, 1] })
  })
})
