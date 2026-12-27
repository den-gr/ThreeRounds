<script setup lang="ts">
// Home (GAMEPLAY §9, STYLE §8): the name in large letters (the logo joins in M7) with a tagline,
// Continue game when an unfinished game is saved, New game, Tutorial and a small Settings link;
// notes for the first launch and for a deleted old save (TECHNICAL §7.1). Tapping the name many
// times turns secret mode on (GAMEPLAY §3.2). App.vue shows Tutorial and Settings on top of Home.
import { computed, ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import {
  MIN_PLAYERS_PER_TEAM,
  RECOMMENDED_MAX_PLAYERS,
  SECRET_COUNTDOWN_TAPS,
  SECRET_UNLOCK_TAPS,
  TEAM_COUNT,
} from '@/config/game.config'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import { playSound, vibrate } from '@/services/feedback.service'
import { useGameStore } from '@/stores/game.store'
import { useSettingsStore } from '@/stores/settings.store'

const emit = defineEmits<{ tutorial: []; settings: [] }>()
const store = useGameStore()
const settings = useSettingsStore()
const confirmingDiscard = ref(false)

/** The player numbers of the tagline: the fewest who can play, and the most recommended. */
const playerRange = { min: MIN_PLAYERS_PER_TEAM * TEAM_COUNT, max: RECOMMENDED_MAX_PLAYERS }

/** Taps on the name since Home opened; leaving Home starts again from 0. */
const nameTaps = ref(0)
const alreadySecret = settings.settings.secretUnlocked
const tapsLeft = computed(() => SECRET_UNLOCK_TAPS - nameTaps.value)

function tapName(): void {
  nameTaps.value += 1
  if (settings.settings.secretUnlocked) return
  if (tapsLeft.value <= 0) {
    settings.unlockSecretPacks()
    playSound('unlock')
    vibrate('unlock')
  } else if (tapsLeft.value <= SECRET_COUNTDOWN_TAPS) {
    playSound('tick')
  }
}

/** What the pill under the tagline says about secret mode; empty: the usual pitch. */
const secretMessage = computed(() => {
  if (nameTaps.value === 0) return ''
  if (alreadySecret) return t('home.secretAlreadyOn')
  if (settings.settings.secretUnlocked) return t('home.secretUnlocked')
  if (tapsLeft.value > SECRET_COUNTDOWN_TAPS) return ''
  return t('home.secretTapsLeft', { count: tapsLeft.value })
})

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
      <h1 class="app-name" @click="tapName">{{ t('app.name') }}</h1>
      <p class="tagline">{{ t('home.tagline', playerRange) }}</p>
      <p class="pitch small" :class="{ secret: secretMessage }" role="status">
        <span class="usual">{{ t('home.pitch') }}</span>
        <span v-if="secretMessage">{{ secretMessage }}</span>
      </p>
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
  /* Many quick taps (secret mode) must not zoom the page or select the text. */
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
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

/* The pill speaks about secret mode for a moment: blush, like the sticky note. The message lies on
   the usual text, which is hidden but keeps its room, so the name doesn't move under the finger. */
.pitch.secret {
  display: grid;
  align-items: center;
  background: var(--color-stack-2);
}

.pitch.secret > span {
  grid-area: 1 / 1;
}

.pitch.secret > .usual {
  visibility: hidden;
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
