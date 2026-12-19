<script setup lang="ts">
// A white sheet sliding up from the bottom over the dimmed screen (STYLE §8): the ☰ menu, the
// Tutorial and Settings. A title, a ✕ close button, the content (scrolls if long) and an optional
// row of actions at the bottom. Tapping the dimmed part closes it too.
import { IconX } from '@tabler/icons-vue'
import { t } from '@/i18n'
import BaseButton from './BaseButton.vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div class="overlay-backdrop sheet-backdrop" @click.self="emit('close')">
    <section class="sheet" role="dialog" aria-modal="true" :aria-label="title">
      <header class="sheet-header">
        <h2 class="sheet-title">{{ title }}</h2>
        <BaseButton :aria-label="t('common.close')" @click="emit('close')">
          <IconX aria-hidden="true" />
        </BaseButton>
      </header>
      <div class="sheet-body">
        <slot />
      </div>
      <!-- A named slot: the parent fills it with <template #actions>. -->
      <div v-if="$slots.actions" class="sheet-actions">
        <slot name="actions" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.sheet-backdrop {
  align-items: flex-end;
  justify-content: center;
}

.sheet {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  width: 100%;
  max-width: var(--layout-max-width);
  max-height: var(--sheet-max-height);
  padding: var(--space-md) var(--space-md) max(var(--space-lg), env(safe-area-inset-bottom));
  border: var(--border);
  border-bottom: none;
  border-radius: var(--radius-card) var(--radius-card) 0 0;
  background: var(--color-card);
  animation: sheet-up var(--dur-base) var(--ease-out);
}

@keyframes sheet-up {
  from {
    transform: translateY(var(--sheet-enter-offset));
  }
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.sheet-title {
  font-size: var(--font-title);
}

/* A long content scrolls inside the sheet; the header and the actions stay in view. */
.sheet-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.sheet-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding-top: var(--space-sm);
}

@media (prefers-reduced-motion: reduce) {
  .sheet {
    animation: none;
  }
}
</style>
