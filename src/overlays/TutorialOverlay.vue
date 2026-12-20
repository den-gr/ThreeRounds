<script setup lang="ts">
// The Tutorial (GAMEPLAY §9): the short rules in a sheet. The goal, teams and turns, the three
// rounds (with their badges, as in the game), swiping and Undo, what to do after breaking a rule
// and the review. At the bottom Back returns to the screen it was opened from; outside a game, Try the
// controls opens Practice too.
import {
  IconAlertCircle,
  IconArrowBackUp,
  IconArrowLeft,
  IconCards,
  IconCheck,
  IconHandFinger,
  IconListCheck,
  IconTrophy,
  IconUsers,
} from '@tabler/icons-vue'
import BaseButton from '@/components/BaseButton.vue'
import BottomSheet from '@/components/BottomSheet.vue'
import RoundBadge from '@/components/RoundBadge.vue'
import { roundInfo } from '@/components/gameDisplay'
import {
  MIN_PLAYERS_PER_TEAM,
  MS_PER_SECOND,
  RECOMMENDED_MAX_PLAYERS,
  ROUND_COUNT,
  TEAM_COUNT,
  TURN_DURATION_MS,
} from '@/config/game.config'
import { t } from '@/i18n'

/** `withPractice`: show Try the controls (not during a game: the players are already playing). */
defineProps<{ withPractice: boolean }>()
const emit = defineEmits<{ close: []; practice: [] }>()

const rounds = Array.from({ length: ROUND_COUNT }, (_, i) => i + 1)
/** The numbers come from the config, so the Tutorial never disagrees with Setup. */
const teamsParams = {
  min: MIN_PLAYERS_PER_TEAM * TEAM_COUNT,
  recommended: RECOMMENDED_MAX_PLAYERS,
  seconds: TURN_DURATION_MS / MS_PER_SECOND,
}
</script>

<template>
  <BottomSheet :title="t('tutorial.title')" @close="emit('close')">
    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconTrophy aria-hidden="true" /></span>
        {{ t('tutorial.goalTitle') }}
      </h3>
      <p>{{ t('tutorial.goal') }}</p>
    </section>

    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconUsers aria-hidden="true" /></span>
        {{ t('tutorial.teamsTitle') }}
      </h3>
      <p>{{ t('tutorial.teams', teamsParams) }}</p>
    </section>

    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconCards aria-hidden="true" /></span>
        {{ t('tutorial.roundsTitle') }}
      </h3>
      <p>{{ t('tutorial.rounds') }}</p>
      <ol class="round-list">
        <li v-for="round in rounds" :key="round" class="round-item">
          <RoundBadge :round="round" />
          <p class="muted">{{ t(roundInfo(round).long) }}</p>
        </li>
      </ol>
      <p class="note">{{ t('tutorial.forbiddenWords') }}</p>
    </section>

    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconHandFinger aria-hidden="true" /></span>
        {{ t('tutorial.swipeTitle') }}
      </h3>
      <p>{{ t('tutorial.swipe') }}</p>
      <p class="action-row">
        <span class="action guessed"><IconCheck aria-hidden="true" /></span>
        {{ t('tutorial.swipeRight') }}
      </p>
      <p class="action-row">
        <span class="action skip"><IconArrowLeft aria-hidden="true" /></span>
        {{ t('tutorial.swipeLeft') }}
      </p>
      <p class="action-row">
        <span class="action undo"><IconArrowBackUp aria-hidden="true" /></span>
        {{ t('tutorial.undo') }}
      </p>
      <p class="muted">{{ t('tutorial.timeLimit') }}</p>
    </section>

    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconAlertCircle aria-hidden="true" /></span>
        {{ t('tutorial.mistakeTitle') }}
      </h3>
      <p>{{ t('tutorial.mistake') }}</p>
    </section>

    <section class="rule">
      <h3 class="rule-title">
        <span class="rule-icon"><IconListCheck aria-hidden="true" /></span>
        {{ t('tutorial.reviewTitle') }}
      </h3>
      <p>{{ t('tutorial.review') }}</p>
    </section>

    <template #actions>
      <BaseButton v-if="withPractice" variant="primary" @click="emit('practice')">
        {{ t('tutorial.tryControls') }}
      </BaseButton>
      <BaseButton :variant="withPractice ? 'secondary' : 'primary'" @click="emit('close')">
        {{ t('common.back') }}
      </BaseButton>
    </template>
  </BottomSheet>
</template>

<style scoped>
.rule {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding-block: var(--space-md);
}

.rule + .rule {
  border-top: var(--border);
}

/* Patrick Hand has no bold: a heading stands out by size, under the sheet's own title (STYLE §3). */
.rule-title {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-heading);
  line-height: var(--line-height-card);
}

.rule-icon,
.action {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-tick);
  height: var(--size-tick);
  border: var(--border);
  border-radius: var(--radius-pill);
}

.rule-icon {
  background: var(--color-stack-1);
}

.rule-icon svg,
.action svg {
  width: var(--size-icon);
  height: var(--size-icon);
  font-size: var(--font-small);
}

.round-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

.round-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-xs);
}

/* The rule players break most often, on a blush note so it stands out. */
.note {
  padding: var(--space-sm) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-stack-2);
}

.action-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.guessed {
  background: var(--color-guessed);
  color: var(--color-on-strong);
}

.skip {
  background: var(--color-skip);
}

/* As in the game: white and quiet. */
.undo {
  background: var(--color-card);
  color: var(--color-ink-muted);
}
</style>
