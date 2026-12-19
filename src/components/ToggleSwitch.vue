<script setup lang="ts">
// An on/off switch with its label (Settings: sound, each card pack). A real checkbox with
// role="switch" inside, so it works with the keyboard and screen readers; only its look is a switch.
import { nextTick } from 'vue'

const props = defineProps<{ checked: boolean; disabled?: boolean }>()
const emit = defineEmits<{ change: [on: boolean] }>()

function onChange(event: Event): void {
  const input = event.target as HTMLInputElement
  emit('change', input.checked)
  // If the parent refused the change, the switch must show the real state again.
  void nextTick(() => (input.checked = props.checked))
}
</script>

<template>
  <label class="switch-row" :class="{ disabled }">
    <span class="label"><slot /></span>
    <input
      class="visually-hidden"
      type="checkbox"
      role="switch"
      :checked="checked"
      :disabled="disabled"
      @change="onChange"
    />
    <span class="track" :class="{ on: checked }" aria-hidden="true">
      <span class="knob" />
    </span>
  </label>
</template>

<style scoped>
.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  min-height: var(--size-tap);
  cursor: pointer;
  user-select: none;
}

.label {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
}

.track {
  position: relative;
  flex-shrink: 0;
  width: var(--switch-width);
  height: var(--switch-height);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-track);
  transition: background-color var(--dur-fast);
}

.track.on {
  background: var(--color-ink);
}

.knob {
  position: absolute;
  top: var(--switch-inset);
  left: var(--switch-inset);
  width: calc(var(--switch-height) - 2 * var(--switch-inset) - 2 * var(--border-width));
  aspect-ratio: 1;
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  transition: transform var(--dur-base) var(--ease-spring);
}

.on .knob {
  transform: translateX(calc(var(--switch-width) - var(--switch-height)));
}

.disabled {
  cursor: default;
}

.disabled .track {
  opacity: var(--opacity-disabled);
}

.switch-row:has(input:focus-visible) .track {
  outline: var(--border-width) dashed var(--color-ink);
  outline-offset: var(--space-xs);
}

@media (prefers-reduced-motion: reduce) {
  .knob {
    transition: none;
  }
}
</style>
