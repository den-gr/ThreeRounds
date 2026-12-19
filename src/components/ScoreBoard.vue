<script setup lang="ts">
// Score table for Game end (GAMEPLAY §7): a row per team, a column per round (headed by the
// round's icon, as in the logo and the badges), and the total.
import { t } from '@/i18n'
import type { Team } from '@/core/types'
import { roundInfo, TEAM_INDEXES } from './gameDisplay'
import TeamPill from './TeamPill.vue'

defineProps<{
  teams: readonly [Team, Team]
  /** Points per team per round: roundScores[team][round - 1]. */
  roundScores: readonly [number[], number[]]
  totals: readonly [number, number]
  rounds: number
}>()
</script>

<template>
  <table class="score-board">
    <thead>
      <tr>
        <th scope="col">
          <span class="visually-hidden">{{ t('scores.team') }}</span>
        </th>
        <th v-for="round in rounds" :key="round" scope="col">
          <component :is="roundInfo(round).icon" class="icon" aria-hidden="true" />
          <span class="visually-hidden">{{ t('rounds.title', { number: round }) }}</span>
        </th>
        <th scope="col" class="small">{{ t('scores.total') }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="team in TEAM_INDEXES" :key="team">
        <th scope="row"><TeamPill :team="team" :label="teams[team].name" /></th>
        <td v-for="round in rounds" :key="round">{{ roundScores[team][round - 1] ?? 0 }}</td>
        <td class="total">{{ totals[team] }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.score-board {
  width: 100%;
  border: var(--border);
  border-radius: var(--radius-card);
  border-spacing: 0;
  background: var(--color-card);
  overflow: hidden;
}

th,
td {
  padding: var(--space-sm);
  text-align: center;
}

tbody tr > * {
  border-top: var(--border);
}

th[scope='row'] {
  text-align: left;
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
  vertical-align: middle;
}

.total {
  font-size: var(--font-title);
  line-height: var(--line-height-card);
}
</style>
