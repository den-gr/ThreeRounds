<script setup lang="ts">
// The card word (STYLE §3): as big as possible, from --font-card-max down to --font-card-min, in
// at most CARD_MAX_LINES lines, wrapping at spaces. Never cut off: a word still too long at the
// smallest size breaks onto the next line instead.
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { CARD_MAX_LINES } from '@/config/game.config'

const props = defineProps<{ text: string }>()
const el = ref<HTMLElement | null>(null)

/** A CSS size (e.g. a token) in px, as the browser computes it on this element. */
function sizeInPx(element: HTMLElement, cssSize: string): number {
  element.style.fontSize = cssSize
  return parseFloat(getComputedStyle(element).fontSize)
}

function fitsAt(element: HTMLElement, sizePx: number): boolean {
  element.style.fontSize = `${sizePx}px`
  const lineHeight = parseFloat(getComputedStyle(element).lineHeight)
  const lines = Math.round(element.scrollHeight / lineHeight)
  return element.scrollWidth <= element.clientWidth && lines <= CARD_MAX_LINES
}

/** Finds the largest whole px size that fits (binary search between the two tokens). */
function fit(): void {
  const element = el.value
  if (!element || element.clientWidth === 0) return
  element.classList.remove('break')
  let low = Math.ceil(sizeInPx(element, 'var(--font-card-min)'))
  let high = Math.floor(sizeInPx(element, 'var(--font-card-max)'))
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (fitsAt(element, middle)) low = middle
    else high = middle - 1
  }
  if (!fitsAt(element, low)) element.classList.add('break')
}

// Fit again when the text changes, the card changes width, or the font finishes loading
// (its letters have a different width than the fallback font's).
watch(() => props.text, fit, { flush: 'post' })
let lastWidth = 0
const resizeObserver = new ResizeObserver(([entry]) => {
  const width = entry?.contentRect.width ?? 0
  if (width !== lastWidth) {
    lastWidth = width
    fit()
  }
})
onMounted(() => {
  const parent = el.value?.parentElement
  if (parent) resizeObserver.observe(parent)
  document.fonts.addEventListener('loadingdone', fit)
  fit()
})
onUnmounted(() => {
  resizeObserver.disconnect()
  document.fonts.removeEventListener('loadingdone', fit)
})
</script>

<template>
  <p ref="el" class="fit-text">{{ text }}</p>
</template>

<style scoped>
.fit-text {
  width: 100%;
  font-family: var(--font-card-family);
  font-size: var(--font-card-max);
  line-height: var(--line-height-card);
  text-align: center;
  overflow-wrap: normal;
  hyphens: none;
}

/* Added by fit() only when a single word is wider than the card even at the smallest size. */
.break {
  overflow-wrap: anywhere;
}
</style>
