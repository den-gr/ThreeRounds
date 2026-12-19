<script setup lang="ts">
// One team in Setup (GAMEPLAY §3): its pill, name field and a − n + player stepper.
// Used with v-model:name and v-model:player-count, so the Setup form keeps the values.
import { IconMinus, IconPlus } from '@tabler/icons-vue'
import BaseButton from '@/components/BaseButton.vue'
import {
  MAX_PLAYERS_PER_TEAM,
  MIN_PLAYERS_PER_TEAM,
  TEAM_NAME_MAX_LENGTH,
} from '@/config/game.config'
import type { TeamIndex } from '@/core/types'
import { t } from '@/i18n'
import TeamPill from './TeamPill.vue'

defineProps<{ team: TeamIndex; defaultName: string }>()
const name = defineModel<string>('name', { required: true })
const playerCount = defineModel<number>('playerCount', { required: true })
</script>

<template>
  <fieldset class="team-fields">
    <legend class="legend"><TeamPill :team="team" :label="name.trim() || defaultName" /></legend>
    <label class="field">
      <span>{{ t('setup.teamName') }}</span>
      <input
        v-model="name"
        type="text"
        :placeholder="defaultName"
        :maxlength="TEAM_NAME_MAX_LENGTH"
        autocomplete="off"
      />
    </label>
    <div class="field">
      <span>{{ t('setup.players') }}</span>
      <div class="stepper">
        <BaseButton
          :aria-label="t('setup.removePlayer')"
          :disabled="playerCount <= MIN_PLAYERS_PER_TEAM"
          @click="playerCount--"
        >
          <IconMinus class="icon" aria-hidden="true" />
        </BaseButton>
        <output class="count">{{ playerCount }}</output>
        <BaseButton
          :aria-label="t('setup.addPlayer')"
          :disabled="playerCount >= MAX_PLAYERS_PER_TEAM"
          @click="playerCount++"
        >
          <IconPlus class="icon" aria-hidden="true" />
        </BaseButton>
      </div>
    </div>
  </fieldset>
</template>

<style scoped>
.team-fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
  padding: 0;
  border: none;
}

.legend {
  margin-bottom: var(--space-sm);
  padding: 0;
}

.field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

/* Inputs keep at least the body size: iPhones zoom into smaller text fields. */
input {
  flex: 1;
  min-width: 0;
  min-height: var(--size-tap);
  padding: var(--space-xs) var(--space-sm);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-card);
  font-size: var(--font-body);
}

.stepper {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.count {
  min-width: var(--space-lg);
  font-size: var(--font-title);
  text-align: center;
}

.icon {
  width: var(--size-icon);
  height: var(--size-icon);
}
</style>
