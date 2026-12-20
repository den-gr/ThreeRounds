<script setup lang="ts">
// Setup (GAMEPLAY §3, STYLE §8): white panels on paper for the teams, the card packs (as chips) with
// the 18+ group behind an age confirmation, then the number of cards (a slider the packs limit),
// Try the controls, and Start at the bottom. The form logic lives in useSetupForm.
import { IconArrowLeft, IconChevronDown } from '@tabler/icons-vue'
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import ChoiceChip from '@/components/ChoiceChip.vue'
import PackLabel from '@/components/PackLabel.vue'
import RangeSlider from '@/components/RangeSlider.vue'
import TeamFields from '@/components/TeamFields.vue'
import { useSetupForm } from '@/composables/useSetupForm'
import { CARD_COUNT_STEP, MIN_CARD_COUNT } from '@/config/game.config'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import { useGameStore } from '@/stores/game.store'

const emit = defineEmits<{ practice: [] }>()
const store = useGameStore()
const {
  offeredPacks,
  adultPacks,
  adultPacksShown,
  showAdultPacks,
  packIds,
  chosenCardCount,
  cardCount,
  maxCount,
  sliderLocked,
  countsLimited,
  teams,
  defaultNames,
  poolSize,
  counting,
  problemText,
  playersHint,
  canStart,
  togglePack,
  start,
} = useSetupForm()

/** "Confirm that all players are 18 or older" is open (GAMEPLAY §3.1). */
const confirmingAge = ref(false)

function confirmAge(): void {
  confirmingAge.value = false
  showAdultPacks()
}
</script>

<template>
  <section class="screen">
    <header class="setup-header">
      <BaseButton :aria-label="t('setup.back')" @click="store.goHome()">
        <IconArrowLeft class="icon" aria-hidden="true" />
      </BaseButton>
      <h1 class="title">{{ t('setup.title') }}</h1>
    </header>

    <section class="panel">
      <h2 class="section-title">{{ t('setup.teams') }}</h2>
      <TeamFields
        v-model:name="teams[0].name"
        v-model:player-count="teams[0].playerCount"
        :team="0"
        :default-name="defaultNames[0]"
      />
      <hr class="divider" />
      <TeamFields
        v-model:name="teams[1].name"
        v-model:player-count="teams[1].playerCount"
        :team="1"
        :default-name="defaultNames[1]"
      />
      <p v-if="playersHint" class="muted small">{{ playersHint }}</p>
    </section>

    <section class="panel">
      <h2 class="section-title">{{ t('setup.packs') }}</h2>
      <div class="chips">
        <ChoiceChip
          v-for="pack in offeredPacks"
          :key="pack.id"
          type="checkbox"
          :checked="packIds.includes(pack.id)"
          @change="togglePack(pack.id)"
        >
          <PackLabel :pack="pack" />
        </ChoiceChip>
      </div>

      <!-- 18+ packs: a closed group, opened only after the age confirmation (GAMEPLAY §3.1). -->
      <template v-if="adultPacks.length > 0">
        <hr class="divider" />
        <BaseButton
          v-if="!adultPacksShown"
          class="adult-toggle"
          :aria-expanded="false"
          @click="confirmingAge = true"
        >
          {{ t('setup.showAdultPacks') }}
          <IconChevronDown class="icon" aria-hidden="true" />
        </BaseButton>
        <template v-else>
          <h3 class="section-title">{{ t('setup.adultPacks') }}</h3>
          <div class="chips">
            <ChoiceChip
              v-for="pack in adultPacks"
              :key="pack.id"
              type="checkbox"
              :checked="packIds.includes(pack.id)"
              @change="togglePack(pack.id)"
            >
              <PackLabel :pack="pack" />
            </ChoiceChip>
          </div>
        </template>
      </template>
    </section>

    <!-- Below the packs: the packs decide how far the slider goes. -->
    <section class="panel">
      <div class="cards-heading">
        <h2 class="section-title">{{ t('setup.cards') }}</h2>
        <span class="card-count" aria-hidden="true">{{ cardCount }}</span>
      </div>
      <!-- Shows the count really used, which may be lower than the one chosen (kept for later). -->
      <RangeSlider
        :model-value="cardCount"
        :label="t('setup.cards')"
        :min="MIN_CARD_COUNT"
        :max="maxCount"
        :step="CARD_COUNT_STEP"
        :disabled="sliderLocked"
        @update:model-value="chosenCardCount = $event"
      />
      <p v-if="countsLimited && poolSize !== null" class="muted small">
        {{ t('setup.poolSize', { count: poolSize }) }}
      </p>
    </section>

    <BaseButton variant="link" @click="emit('practice')">{{ t('setup.tryControls') }}</BaseButton>

    <div class="screen-actions sticky">
      <p v-if="counting" class="panel muted" role="status">{{ t('setup.counting') }}</p>
      <p v-else-if="problemText" class="panel" role="alert">{{ problemText }}</p>
      <BaseButton variant="primary" :disabled="!canStart" @click="start">
        {{ t('setup.start') }}
      </BaseButton>
    </div>

    <ConfirmDialog
      v-if="confirmingAge"
      :title="t('adultConfirm.title')"
      :message="t('adultConfirm.message')"
      :confirm-label="t('adultConfirm.confirm')"
      :cancel-label="t('common.cancel')"
      :danger="false"
      @confirm="confirmAge"
      @cancel="confirmingAge = false"
    />
  </section>
</template>

<style scoped>
.setup-header {
  display: grid;
  grid-template-columns: var(--size-tap) 1fr var(--size-tap);
  align-items: center;
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}

.divider {
  width: 100%;
  margin: var(--space-sm) 0;
  border: none;
  border-top: var(--border);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.adult-toggle {
  align-self: flex-start;
}

.cards-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-md);
}

.card-count {
  font-size: var(--font-heading);
  line-height: var(--line-height-card);
}
</style>
