<script setup lang="ts">
// Round badge (STYLE §2.4): a white pill with the round icon and "Round 2 · one word only".
// With `withRule`, the rule in one line underneath (Ready and Round end screens).
import { computed } from 'vue'
import { t } from '@/i18n'
import { roundInfo } from './gameDisplay'

const props = defineProps<{ round: number; withRule?: boolean }>()
const info = computed(() => roundInfo(props.round))
</script>

<template>
  <div class="round-badge">
    <span class="pill">
      <component :is="info.icon" class="icon" aria-hidden="true" />
      {{ t('rounds.badge', { number: round, rule: t(info.short) }) }}
    </span>
    <p v-if="withRule" class="rule">{{ t(info.long) }}</p>
  </div>
</template>

<style scoped>
.round-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  font-size: var(--font-small);
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

/* Body text sits on a panel, never directly on the background (STYLE §4.1). */
.rule {
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  text-align: center;
}
</style>
