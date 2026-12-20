// Cards and the deck: build the card pool from packs (without duplicates), draw the cards
// for a game, and move a card to the back of the deck (or the back card to the top, for Undo).
import { shuffle } from './random.ts'
import type { Card, CardPack, Rng } from './types.ts'

/** Text used to compare cards: lower case, no accents, single spaces ("Café  Olé" → "cafe ole"). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD') // splits "é" into "e" + an accent mark…
    .replace(/[\u0300-\u036f]/g, '') // …so the accent marks can be removed
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

/** Full card id: `<packId>/<cardId>` (TECHNICAL §6.2). */
export function cardKey(packId: string, cardId: string): string {
  return `${packId}/${cardId}`
}

/**
 * All cards of the given packs, with duplicate texts removed (case- and accent-insensitive).
 * When two packs share a text, the first pack's card is kept.
 */
export function buildCardPool(packs: readonly CardPack[]): Card[] {
  const seen = new Set<string>()
  const pool: Card[] = []
  for (const pack of packs) {
    for (const card of pack.cards) {
      const key = normalizeText(card.text)
      if (seen.has(key)) continue
      seen.add(key)
      pool.push({ id: cardKey(pack.id, card.id), text: card.text, packName: pack.name })
    }
  }
  return pool
}

/** `count` different cards picked at random from the pool (all of them if the pool is smaller). */
export function drawCards(pool: readonly Card[], count: number, rng: Rng): Card[] {
  return shuffle(pool, rng).slice(0, count)
}

/**
 * The deck with its top card moved to the back. A deck of 0 or 1 cards is returned unchanged.
 * Works for a deck of card ids (the game) or of whole cards (Practice).
 */
export function moveTopToBack<T>(deck: readonly T[]): T[] {
  if (deck.length <= 1) return [...deck]
  return [...deck.slice(1), ...deck.slice(0, 1)]
}

/** The opposite: the back card returns to the top (Undo of a Skip). */
export function moveBackToTop<T>(deck: readonly T[]): T[] {
  if (deck.length <= 1) return [...deck]
  return [...deck.slice(-1), ...deck.slice(0, -1)]
}
