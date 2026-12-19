<script setup lang="ts">
// The discreet "18+" marker of adult packs (STYLE §8): white, ink outline, no red, no warning
// icons. On adult pack chips in Setup, and on the Ready screen while an adult pack is in play.
import { t } from '@/i18n'
</script>

<template>
  <span class="adult-pill">{{ t('common.adult') }}</span>
</template>

<style scoped>
.adult-pill {
  display: inline-flex;
  align-items: center;
  padding: 0 var(--space-sm);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  color: var(--color-ink);
  font-size: var(--font-small);
  line-height: var(--line-height);
}
</style>
