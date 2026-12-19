<script setup lang="ts">
// The app's one button (STYLE §4): a big tap target with a soft shadow that presses down, or a
// plain underlined "link" for small choices (Settings on Home, Try the controls in Setup).
// Clicks and attributes like `disabled` pass straight to the inner <button>.
withDefaults(defineProps<{ variant?: 'primary' | 'secondary' | 'danger' | 'link' }>(), {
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

/* Still a full 48px tap target, but without the button look: no outline, no shadow. It keeps a
   white pill behind its text, because body text never sits directly on the pattern (STYLE §4.1). */
.link {
  align-self: center;
  border-color: transparent;
  border-radius: var(--radius-pill);
  box-shadow: none;
  text-decoration: underline;
  text-underline-offset: var(--space-xs);
}

.link:active:not(:disabled) {
  transform: none;
  opacity: var(--opacity-muted);
}
</style>
