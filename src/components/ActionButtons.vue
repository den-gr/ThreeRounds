<script setup lang="ts">
// Skip and Guessed buttons under the card (STYLE §5.1): 48px circles with a label under each,
// Skip on the left (rose, ←), Guessed on the right (sage, ✓). No Undo (GAMEPLAY §5).
import { IconArrowLeft, IconCheck } from '@tabler/icons-vue'
import { t } from '@/i18n'

defineProps<{
  /** Skip does nothing on the last card (GAMEPLAY §4.3). */
  canSkip: boolean
  /** Both off, e.g. during the 3-2-1. */
  disabled?: boolean
}>()
const emit = defineEmits<{ skip: []; guessed: [] }>()
</script>

<template>
  <div class="action-buttons">
    <button
      type="button"
      class="action skip"
      :disabled="disabled || !canSkip"
      @click="emit('skip')"
    >
      <span class="circle"><IconArrowLeft class="icon" aria-hidden="true" /></span>
      {{ t('turn.skip') }}
    </button>
    <button type="button" class="action guessed" :disabled="disabled" @click="emit('guessed')">
      <span class="circle"><IconCheck class="icon" aria-hidden="true" /></span>
      {{ t('turn.guessed') }}
    </button>
  </div>
</template>

<style scoped>
.action-buttons {
  display: flex;
  justify-content: space-between;
  padding-inline: var(--space-xl);
}

.action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  padding: 0;
  border: none;
  background: none;
}

.circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size-action);
  height: var(--size-action);
  border: var(--border);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-soft);
  transition:
    transform var(--dur-fast),
    box-shadow var(--dur-fast);
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.skip .circle {
  background: var(--color-skip);
}

.guessed .circle {
  background: var(--color-guessed);
  color: var(--color-on-strong);
}

.action:active:not(:disabled) .circle {
  transform: translateY(var(--press-offset));
  box-shadow: none;
}

.action:disabled {
  opacity: var(--opacity-disabled);
  cursor: default;
}
</style>
