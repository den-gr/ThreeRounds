<script setup lang="ts">
// Home (GAMEPLAY §9, STYLE §8): the name in large letters (the logo joins in M7), Continue game
// when an unfinished game is saved, New game, and the one-time note when an old saved game was
// deleted (TECHNICAL §7.1). Tutorial and Settings come in M6.
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { t } from '@/i18n'
import ConfirmDialog from '@/overlays/ConfirmDialog.vue'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
const confirmingDiscard = ref(false)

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
    <h1 class="app-name">{{ t('app.name') }}</h1>

    <div v-if="store.outdatedSaveDeleted" class="panel" role="status">
      <p>{{ t('home.outdatedSave') }}</p>
      <BaseButton @click="store.dismissOutdatedNote()">{{ t('common.ok') }}</BaseButton>
    </div>

    <div class="screen-actions home-actions">
      <BaseButton v-if="store.canContinue" variant="primary" @click="store.continueGame()">
        {{ t('home.continueGame') }}
      </BaseButton>
      <BaseButton :variant="store.canContinue ? 'secondary' : 'primary'" @click="newGame">
        {{ t('home.newGame') }}
      </BaseButton>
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
.app-name {
  margin-block: auto;
  font-size: var(--font-hero);
  line-height: var(--line-height-card);
  text-align: center;
}

/* In the thumb zone, but lifted off the bottom edge so they don't feel pushed out of the screen. */
.home-actions {
  margin-bottom: var(--space-home-bottom);
}
</style>
