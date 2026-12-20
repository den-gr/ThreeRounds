<script setup lang="ts">
// Practice (GAMEPLAY §8, STYLE §5.4): the real Play screen, to learn the controls. The same card
// stack, swipe, buttons, Undo and sounds, with no timer, no score and no rounds: a "nothing counts"
// ribbon, live counters, and one way out, Stop practice. Covers the screen it was opened from.
import { IconArrowLeft, IconCheck } from '@tabler/icons-vue'
import { ref } from 'vue'
import ActionButtons from '@/components/ActionButtons.vue'
import BaseButton from '@/components/BaseButton.vue'
import CardStack from '@/components/CardStack.vue'
import UndoButton from '@/components/UndoButton.vue'
import { usePractice } from '@/composables/usePractice'
import { UNDO_WINDOW_MS } from '@/config/game.config'
import { t } from '@/i18n'

const emit = defineEmits<{ close: [] }>()
const { card, loading, guessed, skipped, canSkip, showHint, undoable, act, undo } = usePractice()

/** The pile, so the buttons can make the card fly as if it were swiped. */
const stack = ref<InstanceType<typeof CardStack> | null>(null)

/** Undo: the card comes back from the side it flew to. */
function onUndo(): void {
  const action = undo()
  if (action) stack.value?.comeBack(action === 'guessed' ? 'guessed' : 'skip')
}
</script>

<template>
  <div class="practice-overlay" role="dialog" aria-modal="true" :aria-label="t('practice.ribbon')">
    <div class="screen-background" aria-hidden="true" />
    <section class="screen practice">
      <!-- Where the game shows the team pill and the timer. -->
      <header class="practice-header">
        <span class="pill">{{ t('practice.ribbon') }}</span>
        <span
          class="pill counters"
          role="status"
          :aria-label="t('practice.counts', { guessed, skipped })"
        >
          <IconCheck class="icon" aria-hidden="true" />{{ guessed }}
          <span aria-hidden="true">·</span>
          <IconArrowLeft class="icon" aria-hidden="true" />{{ skipped }}
        </span>
      </header>
      <!-- Where the game shows the round badge, and Undo under the counters, as in a game. -->
      <div class="sub-header">
        <p class="pill small">{{ t('ready.swipeHint') }}</p>
        <UndoButton :last="undoable" :window-ms="UNDO_WINDOW_MS" @undo="onUndo" />
      </div>

      <CardStack
        ref="stack"
        :card-id="card?.id"
        :text="card?.text"
        :pack-name="card?.packName"
        :face-down="!card"
        :can-skip="canSkip"
        :hint="showHint"
        @guessed="act('guessed')"
        @skip="act('skipped')"
      >
        <template #back>
          <p class="back-text">{{ loading ? t('practice.loading') : t('practice.noCards') }}</p>
        </template>
      </CardStack>

      <ActionButtons
        :can-skip="canSkip"
        :disabled="!card"
        @skip="stack?.fling('skip')"
        @guessed="stack?.fling('guessed')"
      />
      <BaseButton @click="emit('close')">{{ t('practice.stop') }}</BaseButton>
    </section>
  </div>
</template>

<style scoped>
/* Full screen, above the screen it was opened from, sliding up like a sheet. */
.practice-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--layer-practice);
  display: flex;
  justify-content: center;
  animation: practice-up var(--dur-sheet) var(--ease-out);
}

/* The same column as every screen (base.css #app), inside the safe areas. */
.practice {
  width: 100%;
  max-width: var(--layout-max-width);
  padding: max(var(--space-md), env(safe-area-inset-top))
    max(var(--space-md), env(safe-area-inset-right))
    max(var(--space-md), env(safe-area-inset-bottom))
    max(var(--space-md), env(safe-area-inset-left));
}

.practice-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}

/* Small text sits on a white pill, never directly on the background (STYLE §4.1). */
.pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xs) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  font-size: var(--font-small);
}

.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.back-text {
  text-align: center;
}

@keyframes practice-up {
  from {
    opacity: 0;
    transform: translateY(var(--sheet-enter-offset));
  }
}

@media (prefers-reduced-motion: reduce) {
  .practice-overlay {
    animation: none;
  }
}
</style>
