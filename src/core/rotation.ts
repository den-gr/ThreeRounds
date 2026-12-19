// Turn order (GAMEPLAY §4.2): teams alternate, and inside each team the players
// describe in turn (1, 2, 3… then 1 again). Both continue across rounds.
import type { Team, TeamIndex } from './types.ts'

/** The part of GameState that says who plays next. */
export interface Rotation {
  currentTeam: TeamIndex
  nextPlayer: [number, number]
}

export function otherTeam(team: TeamIndex): TeamIndex {
  return team === 0 ? 1 : 0
}

/** The player after `current` in a team of `playerCount` players (1-based, wraps to 1). */
export function nextPlayerNumber(current: number, playerCount: number): number {
  return (current % playerCount) + 1
}

/** After every turn: the other team plays; this team's next player describes next time. */
export function rotateAfterTurn(rotation: Rotation, teams: readonly [Team, Team]): Rotation {
  const team = rotation.currentTeam
  const nextPlayer: [number, number] = [...rotation.nextPlayer]
  nextPlayer[team] = nextPlayerNumber(nextPlayer[team], teams[team].playerCount)
  return { currentTeam: otherTeam(team), nextPlayer }
}
