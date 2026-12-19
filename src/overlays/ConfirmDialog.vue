<script setup lang="ts">
// Reusable "Are you sure?" dialog (STYLE §8): a centred card over the dimmed screen, the safe
// choice on the left and the confirming one on the right (red when it deletes something).
import BaseButton from '@/components/BaseButton.vue'

withDefaults(
  defineProps<{
    title: string
    message?: string
    confirmLabel: string
    cancelLabel: string
    /** The confirming choice deletes something: shown in the danger color. */
    danger?: boolean
  }>(),
  { message: '', danger: true },
)
const emit = defineEmits<{ confirm: []; cancel: [] }>()
</script>

<template>
  <div class="overlay-backdrop confirm-backdrop" @click.self="emit('cancel')">
    <div class="dialog panel" role="alertdialog" aria-modal="true" :aria-label="title">
      <h2 class="dialog-title">{{ title }}</h2>
      <p v-if="message">{{ message }}</p>
      <div class="choices">
        <BaseButton @click="emit('cancel')">{{ cancelLabel }}</BaseButton>
        <BaseButton :variant="danger ? 'danger' : 'primary'" @click="emit('confirm')">
          {{ confirmLabel }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.confirm-backdrop {
  z-index: var(--layer-dialog);
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
}

.dialog {
  width: 100%;
  max-width: var(--layout-max-width);
  gap: var(--space-md);
}

.dialog-title {
  font-size: var(--font-title);
}

.choices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-sm);
}
</style>
