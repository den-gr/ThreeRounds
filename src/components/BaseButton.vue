<script setup lang="ts">
// The app's one button (STYLE §4): a big tap target with a soft shadow that presses down.
// Clicks and attributes like `disabled` pass straight to the inner <button>.
withDefaults(defineProps<{ variant?: 'primary' | 'secondary' | 'danger' }>(), {
  variant: 'secondary',
})
</script>

<template>
  <button type="button" class="base-button" :class="variant">
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-width: var(--size-tap);
  min-height: var(--size-tap);
  padding: var(--space-sm) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
  font-size: var(--font-button);
  transition:
    transform var(--dur-fast),
    box-shadow var(--dur-fast);
}

.base-button:active:not(:disabled) {
  transform: translateY(var(--press-offset));
  box-shadow: none;
}

.base-button:disabled {
  opacity: var(--opacity-disabled);
  cursor: default;
}

.primary {
  background: var(--color-ink);
  color: var(--color-on-strong);
}

.danger {
  background: var(--color-danger);
  color: var(--color-on-strong);
}
</style>
