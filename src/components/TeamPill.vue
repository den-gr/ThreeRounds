<script setup lang="ts">
// Team pill (STYLE §2.3): the team's strong color, its icon (★ Team A, ⚡ Team B) and a label,
// so a team is never shown by color alone.
import type { TeamIndex } from '@/core/types'
import { TEAM_ICONS } from './gameDisplay'

defineProps<{ team: TeamIndex; label: string }>()
</script>

<template>
  <span class="team-pill" :class="`team-${team}`">
    <component :is="TEAM_ICONS[team]" class="icon" aria-hidden="true" />
    {{ label }}
  </span>
</template>

<style scoped>
.team-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  max-width: 100%;
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--team-strong);
  color: var(--color-on-strong);
  overflow-wrap: anywhere;
}

.icon {
  flex-shrink: 0;
  width: var(--size-icon);
  height: var(--size-icon);
}
</style>
