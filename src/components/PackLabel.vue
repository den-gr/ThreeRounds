<script setup lang="ts">
// A card pack's label (STYLE §8): its name, the "18+" pill for an adult pack, and its card count,
// dimmed. Used inside the pack chips of Setup and the pack switches of Settings.
import type { PackInfo } from '@/core/types'
import { t } from '@/i18n'
import AdultPill from './AdultPill.vue'

defineProps<{ pack: PackInfo }>()
</script>

<!-- Several elements side by side, with no wrapper: they line up in the chip or switch around. -->
<template>
  <span>{{ pack.name }}</span>
  <AdultPill v-if="pack.adult" />
  <span class="count small">{{ t('setup.packCards', { count: pack.cardCount }) }}</span>
</template>

<style scoped>
/* Dimmed with opacity, not a grey color, so it reads on a white chip and on a checked ink chip. */
.count {
  opacity: var(--opacity-muted);
}
</style>
