<script setup lang="ts">
// Home (GAMEPLAY §9, STYLE §8): the name in large letters (the logo joins in M7) with a
// tagline telling newcomers what this is, Continue game when an unfinished game is saved, New game, Tutorial and a small Settings link. The first time,
// a note suggests the Tutorial; and a one-time note says when an old saved game was deleted
// (TECHNICAL §7.1). Tutorial and Settings open on top of Home (App.vue shows them).
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { MIN_PLAYERS_PER_TEAM, RECOMMENDED_MAX_PLAYERS, TEAM_COUNT } from '@/config/game.config'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'

const emit = defineEmits<{ tutorial: []; settings: [] }>()
const store = useGameStore()
const settings = useSettingsStore()
const confirmingDiscard = ref(false)

/** The player numbers of the tagline: the fewest who can play, and the most recommended. */
const playerRange = { min: MIN_PLAYERS_PER_TEAM * TEAM_COUNT, max: RECOMMENDED_MAX_PLAYERS }

/** With a saved game, New game first asks to discard it. */
function newGame(): void {
  if (store.canContinue) confirmingDiscard.value = true
  else store.openSetup()
}

function discardAndSetUp(): void {
  confirmingDiscard.value = false
  store.discardGame()
  store.openSetup()
}
</script>

<template>
  <section class="screen">
    <header class="intro">
      <h1 class="app-name">{{ t('app.name') }}</h1>
      <p class="tagline">{{ t('home.tagline', playerRange) }}</p>
      <p class="pitch small">{{ t('home.pitch') }}</p>
    </header>

    <div v-if="store.outdatedSaveDeleted" class="panel" role="status">
      <p>{{ t('home.outdatedSave') }}</p>
      <BaseButton @click="store.dismissOutdatedNote()">{{ t('common.ok') }}</BaseButton>
    </div>

    <!-- Any tap on these buttons means the player found their way: the first-launch note goes. -->
    <div class="screen-actions home-actions" @click.capture="settings.markFirstLaunchHintSeen()">
      <p v-if="!settings.settings.firstLaunchHintSeen" class="note">
        {{ t('home.firstLaunchHint') }}
      </p>
      <BaseButton v-if="store.canContinue" variant="primary" @click="store.continueGame()">
        {{ t('home.continueGame') }}
      </BaseButton>
      <BaseButton :variant="store.canContinue ? 'secondary' : 'primary'" @click="newGame">
        {{ t('home.newGame') }}
      </BaseButton>
      <BaseButton @click="emit('tutorial')">{{ t('home.tutorial') }}</BaseButton>
      <BaseButton variant="link" @click="emit('settings')">{{ t('home.settings') }}</BaseButton>
    </div>

    <ConfirmDialog
      v-if="confirmingDiscard"
      :title="t('home.discardTitle')"
      :message="t('home.discardMessage')"
      :confirm-label="t('home.discardConfirm')"
      :cancel-label="t('common.cancel')"
      @confirm="discardAndSetUp"
      @cancel="confirmingDiscard = false"
    />
  </section>
</template>

<style scoped>
/* Centred in the space above the buttons. */
.intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  margin-block: auto;
  text-align: center;
}

.app-name {
  font-size: var(--font-hero);
  line-height: var(--line-height-card);
}

/* Large enough to sit directly on the background (STYLE §4.1). */
.tagline {
  font-size: var(--font-heading);
  line-height: var(--line-height-card);
  text-wrap: balance;
}

/* Small text sits on a white pill, never directly on the background pattern (STYLE §4.1). */
.pitch {
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  text-wrap: balance;
}

/* In the thumb zone, but lifted off the bottom edge so they don't feel pushed out of the screen. */
.home-actions {
  margin-bottom: var(--space-home-bottom);
}

/* A sticky note on the table, pointing at the Tutorial below it. */
.note {
  align-self: center;
  margin-bottom: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border: var(--border);
  border-radius: var(--radius-button);
  background: var(--color-stack-2);
  box-shadow: var(--shadow-soft);
  text-align: center;
  transform: rotate(var(--note-rotate));
}
</style>
