// Scores (GAMEPLAY §10): 1 point per card solved and confirmed in the review, and the review list.
// Scores are always computed from the turns, never stored or edited by hand.
import type { Card, ConfirmedTurn, ReviewCard, TeamIndex, TurnState } from './types.ts'

/** What the review needs of a turn: its actions, the unticked cards and the card on screen at 0. */
type ReviewedTurn = Pick<TurnState, 'log' | 'untickedCardIds' | 'timeUpCard'>

const cardText = (cards: readonly Card[], id: string) =>
  cards.find((card) => card.id === id)?.text ?? ''

/** The review list (GAMEPLAY §5.1): every card guessed in the turn, in order, with its tick. */
export function reviewCards(cards: readonly Card[], turn: ReviewedTurn): ReviewCard[] {
  return turn.log
    .filter((entry) => entry.action === 'guessed')
    .map((entry) => ({
      id: entry.cardId,
      text: cardText(cards, entry.cardId),
      counted: !turn.untickedCardIds.includes(entry.cardId),
    }))
}

/** The review's last row: the card on screen when time ran out, if any, with its tick. */
export function timeUpReviewCard(cards: readonly Card[], turn: ReviewedTurn): ReviewCard | null {
  const late = turn.timeUpCard
  return late ? { id: late.id, text: cardText(cards, late.id), counted: late.counted } : null
}

/**
 * Cards solved in a turn: those guessed and not unticked in the review, in the order they were
 * guessed, then the card on screen at 0 if the review counts it.
 */
export function solvedCardIds(turn: ReviewedTurn): string[] {
  const guessed = turn.log
    .filter((entry) => entry.action === 'guessed' && !turn.untickedCardIds.includes(entry.cardId))
    .map((entry) => entry.cardId)
  return turn.timeUpCard?.counted ? [...guessed, turn.timeUpCard.id] : guessed
}

/** Points of a turn under review: the live "+7" (GAMEPLAY §5.1). */
export function turnPoints(turn: ReviewedTurn): number {
  return solvedCardIds(turn).length
}

/** Points per team per round: result[team][round - 1]. */
export function scoresByRound(
  history: readonly ConfirmedTurn[],
  roundCount: number,
): [number[], number[]] {
  const scores: [number[], number[]] = [
    new Array<number>(roundCount).fill(0),
    new Array<number>(roundCount).fill(0),
  ]
  for (const turn of history) {
    const roundIndex = turn.round - 1
    scores[turn.team][roundIndex] = (scores[turn.team][roundIndex] ?? 0) + turn.solvedCardIds.length
  }
  return scores
}

/** Total points of each team. */
export function totalScores(history: readonly ConfirmedTurn[]): [number, number] {
  const totals: [number, number] = [0, 0]
  for (const turn of history) {
    totals[turn.team] += turn.solvedCardIds.length
  }
  return totals
}

/** The team with more points, or 'draw' when the totals are equal (GAMEPLAY §7). */
export function winner(history: readonly ConfirmedTurn[]): TeamIndex | 'draw' {
  const [a, b] = totalScores(history)
  if (a === b) return 'draw'
  return a > b ? 0 : 1
}
