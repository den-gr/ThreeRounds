// How teams and rounds look on screen (STYLE §2.3, §2.4): team icons and each round's icon and
// rule texts. Shared by the components, so a team or a round always looks the same.
import { IconBolt, IconHandStop, IconMessage, IconMessages, IconStar } from '@tabler/icons-vue'
import type { Component } from 'vue'
import type { TeamIndex } from '@/core/types'
import type { TranslationKey } from '@/i18n'

/** Both teams, in order: Team A (0), Team B (1). */
export const TEAM_INDEXES: readonly TeamIndex[] = [0, 1]

/** ★ for Team A, ⚡ for Team B: a team is never shown by color alone. */
export const TEAM_ICONS: Readonly<Record<TeamIndex, Component>> = { 0: IconStar, 1: IconBolt }

interface RoundInfo {
  icon: Component
  /** The rule in a few words, for the badge. */
  short: TranslationKey
  /** The rule in one line. */
  long: TranslationKey
}

const ROUNDS: readonly [RoundInfo, ...RoundInfo[]] = [
  { icon: IconMessages, short: 'rounds.short.describe', long: 'rounds.long.describe' },
  { icon: IconMessage, short: 'rounds.short.oneWord', long: 'rounds.long.oneWord' },
  { icon: IconHandStop, short: 'rounds.short.mime', long: 'rounds.long.mime' },
]

/** Icon and rule of a round (1-based). Beyond round 3 (only if the config grows): the last one. */
export function roundInfo(round: number): RoundInfo {
  return ROUNDS[Math.min(Math.max(round, 1), ROUNDS.length) - 1] ?? ROUNDS[0]
}
