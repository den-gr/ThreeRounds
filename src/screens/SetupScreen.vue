<script setup lang="ts">
// Setup (GAMEPLAY §3, STYLE §8): white panels on paper for the teams, the number of cards and the
// card packs (as chips), then Start at the bottom. The form logic lives in useSetupForm.
import { IconArrowLeft } from '@tabler/icons-vue'
import BaseButton from '@/components/BaseButton.vue'
import ChoiceChip from '@/components/ChoiceChip.vue'
import TeamFields from '@/components/TeamFields.vue'
import { useSetupForm } from '@/composables/useSetupForm'
import { CARD_COUNT_OPTIONS } from '@/config/game.config'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
const {
  offeredPacks,
  packIds,
  chosenCardCount,
  cardCount,
  isCountAvailable,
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
      <h2 class="section-title">{{ t('setup.cards') }}</h2>
      <div class="chips">
        <!-- Checked = the count really used, which may be lower than the one chosen. -->
        <ChoiceChip
          v-for="count in CARD_COUNT_OPTIONS"
          :key="count"
          type="radio"
          name="card-count"
          :checked="cardCount === count"
          :disabled="!isCountAvailable(count)"
          @change="chosenCardCount = count"
        >
          {{ count }}
        </ChoiceChip>
      </div>
      <p v-if="countsLimited && poolSize !== null" class="muted small">
        {{ t('setup.poolSize', { count: poolSize }) }}
      </p>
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
          {{ pack.name }}
          <span class="pack-count small">{{
            t('setup.packCards', { count: pack.cardCount })
          }}</span>
        </ChoiceChip>
      </div>
    </section>

    <div class="screen-actions sticky">
      <p v-if="counting" class="panel muted" role="status">{{ t('setup.counting') }}</p>
      <p v-else-if="problemText" class="panel" role="alert">{{ problemText }}</p>
      <BaseButton variant="primary" :disabled="!canStart" @click="start">
        {{ t('setup.start') }}
      </BaseButton>
    </div>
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

.section-title {
  font-size: var(--font-body);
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

.pack-count {
  opacity: var(--opacity-muted);
}
</style>
