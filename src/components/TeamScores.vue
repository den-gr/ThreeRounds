<script setup lang="ts">
// Scores side by side, one column per team (STYLE §8: Ready and Round end): the team pill, then
// one line per score ("Round 2 · 7", "Total · 12"); the main line is big.
import type { Team } from '@/core/types'
import { TEAM_INDEXES } from './gameDisplay'
import TeamPill from './TeamPill.vue'

defineProps<{
  teams: readonly [Team, Team]
  lines: readonly { label: string; values: readonly [number, number]; main?: boolean }[]
}>()
</script>

<template>
  <div class="team-scores">
    <div v-for="team in TEAM_INDEXES" :key="team" class="column panel">
      <TeamPill :team="team" :label="teams[team].name" />
      <p v-for="line in lines" :key="line.label" class="line" :class="{ main: line.main }">
        <span class="label">{{ line.label }}</span>
        <span class="value">{{ line.values[team] }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.team-scores {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-sm);
}

.column {
  align-items: center;
  text-align: center;
}

.line {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.label {
  color: var(--color-ink-muted);
  font-size: var(--font-small);
}

.main .value {
  font-size: var(--font-title);
  line-height: var(--line-height-card);
}
</style>
