<script setup lang="ts">
// Settings (GAMEPLAY §9), a sheet opened from Home: the UI language, Sound on/off, a switch for
// each card pack of the card language (only switched-on packs are offered in Setup and Practice;
// at least one stays on) and, in their own group, for each 18+ pack (any number may be off).
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import BottomSheet from '@/components/BottomSheet.vue'
import ChoiceChip from '@/components/ChoiceChip.vue'
import PackLabel from '@/components/PackLabel.vue'
import ToggleSwitch from '@/components/ToggleSwitch.vue'
import { SUPPORTED_LOCALES } from '@/config/locales.config'
import { localeName, t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings.store'

const emit = defineEmits<{ close: [] }>()
const store = useSettingsStore()

const packs = computed(() => store.languagePacks.filter((pack) => !pack.adult))
/** The card language's 18+ packs; none in this language: no 18+ group here either. */
const adultPacks = computed(() => store.languagePacks.filter((pack) => pack.adult))

const isOn = (id: string) =>
  store.packsOn.some((pack) => pack.id === id) || store.adultPacksOn.some((pack) => pack.id === id)
/** The last non-adult pack that is on can't be switched off. */
const isLastOn = (id: string) => store.packsOn.length === 1 && store.packsOn[0]?.id === id
</script>

<template>
  <BottomSheet :title="t('settings.title')" @close="emit('close')">
    <section class="group">
      <h3 class="section-title">{{ t('settings.language') }}</h3>
      <div class="chips">
        <ChoiceChip
          v-for="code in SUPPORTED_LOCALES"
          :key="code"
          type="radio"
          name="ui-language"
          :checked="store.settings.uiLocale === code"
          @change="store.setUiLocale(code)"
        >
          {{ localeName(code) }}
        </ChoiceChip>
      </div>
    </section>

    <section class="group">
      <ToggleSwitch :checked="store.settings.soundOn" @change="store.setSoundOn">
        <span class="section-title">{{ t('settings.sound') }}</span>
      </ToggleSwitch>
    </section>

    <section class="group">
      <h3 class="section-title">{{ t('settings.packs') }}</h3>
      <p class="muted small">{{ t('settings.packsHint') }}</p>
      <ToggleSwitch
        v-for="pack in packs"
        :key="pack.id"
        :checked="isOn(pack.id)"
        :disabled="isLastOn(pack.id)"
        @change="(on) => store.setPackOn(pack.id, on)"
      >
        <PackLabel :pack="pack" />
      </ToggleSwitch>
      <p v-if="store.packsOn.length === 1" class="muted small">{{ t('settings.lastPackOn') }}</p>
    </section>

    <section v-if="adultPacks.length > 0" class="group">
      <h3 class="section-title">{{ t('settings.adultPacks') }}</h3>
      <p class="muted small">{{ t('settings.adultPacksHint') }}</p>
      <ToggleSwitch
        v-for="pack in adultPacks"
        :key="pack.id"
        :checked="isOn(pack.id)"
        @change="(on) => store.setPackOn(pack.id, on)"
      >
        <PackLabel :pack="pack" />
      </ToggleSwitch>
    </section>

    <template #actions>
      <BaseButton variant="primary" @click="emit('close')">{{ t('common.done') }}</BaseButton>
    </template>
  </BottomSheet>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding-block: var(--space-sm);
}

.group + .group {
  border-top: var(--border);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
</style>
