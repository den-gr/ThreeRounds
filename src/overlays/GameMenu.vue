<script setup lang="ts">
// The ☰ menu (GAMEPLAY §9): a sheet on in-game screens except Play and Game end. Tutorial,
// Sound on/off, Home (the game stays saved) and End game.
import { IconVolume, IconVolumeOff } from '@tabler/icons-vue'
import BaseButton from '@/components/BaseButton.vue'
import BottomSheet from '@/components/BottomSheet.vue'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings.store'

const emit = defineEmits<{
  close: []
  tutorial: []
  home: []
  endGame: []
}>()
const settings = useSettingsStore()
</script>

<template>
  <BottomSheet :title="t('menu.title')" @close="emit('close')">
    <BaseButton @click="emit('tutorial')">{{ t('menu.tutorial') }}</BaseButton>
    <BaseButton
      :aria-pressed="settings.settings.soundOn"
      @click="settings.setSoundOn(!settings.settings.soundOn)"
    >
      <IconVolume v-if="settings.settings.soundOn" class="icon" aria-hidden="true" />
      <IconVolumeOff v-else class="icon" aria-hidden="true" />
      {{ settings.settings.soundOn ? t('menu.soundOn') : t('menu.soundOff') }}
    </BaseButton>
    <BaseButton @click="emit('home')">{{ t('menu.home') }}</BaseButton>
    <p class="muted hint">{{ t('menu.homeHint') }}</p>
    <BaseButton variant="danger" @click="emit('endGame')">{{ t('menu.endGame') }}</BaseButton>
  </BottomSheet>
</template>

<style scoped>
.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.hint {
  margin-bottom: var(--space-md);
  font-size: var(--font-small);
  text-align: center;
}
</style>
