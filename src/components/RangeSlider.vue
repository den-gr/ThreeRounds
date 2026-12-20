<script setup lang="ts">
// A slider for a number (Setup: the number of cards), with its two ends written under it. A real
// range input, so it works with a finger, the keyboard and screen readers; only its look is ours.
import { computed } from 'vue'

const props = defineProps<{
  /** Read by screen readers: the slider has no visible label of its own. */
  label: string
  min: number
  max: number
  step: number
  disabled?: boolean
}>()
const value = defineModel<number>({ required: true })

function onInput(event: Event): void {
  value.value = Number((event.target as HTMLInputElement).value)
}

/** How much of the track is filled, up to the knob. Full when there is only one value. */
const fill = computed(() => {
  const range = props.max - props.min
  const part = range > 0 ? (value.value - props.min) / range : 1
  return `${Math.min(Math.max(part, 0), 1) * 100}%`
})
</script>

<template>
  <div class="slider" :class="{ disabled }">
    <!-- Not v-model: it writes the value before min/max change, and the browser would cut a new
         value to the old end (max 20 → 50 with 40: the knob stuck at 20). Vue sets the bindings
         in this order, so `:value` must stay after `:min` / `:max`. -->
    <input
      class="range"
      type="range"
      :aria-label="label"
      :min="min"
      :max="max"
      :step="step"
      :value="value"
      :disabled="disabled"
      :style="{ '--fill': fill }"
      @input="onInput"
    />
    <div class="ends small muted" aria-hidden="true">
      <span>{{ min }}</span>
      <span>{{ max }}</span>
    </div>
  </div>
</template>

<style scoped>
.slider {
  display: flex;
  flex-direction: column;
}

/* The input is a full tap target high; the thin track and the knob are drawn inside it. */
.range {
  width: 100%;
  height: var(--size-tap);
  margin: 0;
  background: transparent;
  cursor: pointer;
  appearance: none;
}

.range:focus-visible {
  outline: var(--border-width) dashed var(--color-ink);
  outline-offset: var(--space-xs);
}

.disabled .range {
  cursor: default;
}

.disabled {
  opacity: var(--opacity-disabled);
}

/* Each browser engine draws its own parts, so every rule is written once per engine
   (a rule naming both would be dropped by both). */
.range::-webkit-slider-runnable-track {
  box-sizing: border-box;
  height: var(--slider-track-height);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: linear-gradient(
    to right,
    var(--color-ink) var(--fill),
    var(--color-track) var(--fill)
  );
}

.range::-moz-range-track {
  box-sizing: border-box;
  height: var(--slider-track-height);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: linear-gradient(
    to right,
    var(--color-ink) var(--fill),
    var(--color-track) var(--fill)
  );
}

.range::-webkit-slider-thumb {
  box-sizing: border-box;
  width: var(--slider-thumb-size);
  height: var(--slider-thumb-size);
  /* Centred on the track: WebKit puts the knob at the top of it */
  margin-top: calc(
    (var(--slider-track-height) - 2 * var(--border-width) - var(--slider-thumb-size)) / 2
  );
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
  appearance: none;
}

.range::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--slider-thumb-size);
  height: var(--slider-thumb-size);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  box-shadow: var(--shadow-soft);
}

.ends {
  display: flex;
  justify-content: space-between;
}
</style>
