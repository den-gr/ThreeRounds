<script setup lang="ts">
// A toggle chip for choices (STYLE §8: the pack chips in Setup, the language in Settings). Built on
// a real radio button or checkbox, so it works with the keyboard and screen readers; only its look
// is a pill.
import { IconCheck } from '@tabler/icons-vue'

defineProps<{ type: 'radio' | 'checkbox'; checked: boolean; disabled?: boolean; name?: string }>()
const emit = defineEmits<{ change: [] }>()
</script>

<template>
  <label class="chip" :class="{ checked, disabled }">
    <input
      class="visually-hidden"
      :type="type"
      :name="name"
      :checked="checked"
      :disabled="disabled"
      @change="emit('change')"
    />
    <IconCheck v-if="checked" class="icon" aria-hidden="true" />
    <slot />
  </label>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  min-height: var(--size-tap);
  padding: var(--space-xs) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  cursor: pointer;
  user-select: none;
}

.checked {
  background: var(--color-ink);
  color: var(--color-on-strong);
}

.disabled {
  opacity: var(--opacity-disabled);
  cursor: default;
}

.chip:has(input:focus-visible) {
  outline: var(--border-width) dashed var(--color-ink);
  outline-offset: var(--space-xs);
}

.icon {
  flex-shrink: 0;
  width: var(--size-icon);
  height: var(--size-icon);
}
</style>
