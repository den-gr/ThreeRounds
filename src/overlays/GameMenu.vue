<script setup lang="ts">
// The ☰ menu (GAMEPLAY §9): a sheet sliding up from the bottom, on in-game screens except Play and
// Game end. Sound on/off, Home (the game stays saved) and End game; Tutorial and Try the controls
// join in M6.
import { IconVolume, IconVolumeOff, IconX } from '@tabler/icons-vue'
import BaseButton from '@/components/BaseButton.vue'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings.store'

const emit = defineEmits<{ close: []; home: []; endGame: [] }>()
const settings = useSettingsStore()
</script>

<template>
  <div class="overlay-backdrop menu-backdrop" @click.self="emit('close')">
    <section class="sheet" role="dialog" aria-modal="true" :aria-label="t('menu.title')">
      <header class="sheet-header">
        <h2 class="sheet-title">{{ t('menu.title') }}</h2>
        <BaseButton :aria-label="t('common.close')" @click="emit('close')">
          <IconX aria-hidden="true" />
        </BaseButton>
      </header>
      <BaseButton
        :aria-pressed="settings.settings.soundOn"
        @click="settings.setSoundOn(!settings.settings.soundOn)"
      >
        <span class="with-icon">
          <IconVolume v-if="settings.settings.soundOn" class="icon" aria-hidden="true" />
          <IconVolumeOff v-else class="icon" aria-hidden="true" />
          {{ settings.settings.soundOn ? t('menu.soundOn') : t('menu.soundOff') }}
        </span>
      </BaseButton>
      <BaseButton @click="emit('home')">{{ t('menu.home') }}</BaseButton>
      <p class="muted hint">{{ t('menu.homeHint') }}</p>
      <BaseButton variant="danger" @click="emit('endGame')">{{ t('menu.endGame') }}</BaseButton>
    </section>
  </div>
</template>

<style scoped>
.menu-backdrop {
  align-items: flex-end;
  justify-content: center;
}

.sheet {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  width: 100%;
  max-width: var(--layout-max-width);
  padding: var(--space-md) var(--space-md) max(var(--space-lg), env(safe-area-inset-bottom));
  border: var(--border);
  border-bottom: none;
  border-radius: var(--radius-card) var(--radius-card) 0 0;
  background: var(--color-card);
  animation: sheet-up var(--dur-base) var(--ease-out);
}

@keyframes sheet-up {
  from {
    transform: translateY(var(--sheet-enter-offset));
  }
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sheet-title {
  font-size: var(--font-title);
}

.with-icon {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.hint {
  margin-bottom: var(--space-md);
  font-size: var(--font-small);
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .sheet {
    animation: none;
  }
}
</style>
