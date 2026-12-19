<script setup lang="ts">
// Paused (TECHNICAL §7.2, STYLE §8): after a reload or leaving mid-turn. The card lies face down
// with the saved time left on it, and Continue restarts the timer from there.
import { computed } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import CardStack from '@/components/CardStack.vue'
import TimerRing from '@/components/TimerRing.vue'
import { useCountdown } from '@/composables/useCountdown'
import { t } from '@/i18n'
import { useGameStore } from '@/stores/game.store'

const store = useGameStore()
const { secondsLeft, fractionLeft, finalSeconds } = useCountdown(() => store.game?.turn)
const team = computed(() => store.game?.turn?.team ?? 0)
</script>

<template>
  <section class="screen">
    <h1 class="title">{{ t('paused.title') }}</h1>
    <CardStack face-down>
      <template #back>
        <TimerRing
          :team="team"
          :seconds="secondsLeft"
          :fraction="fractionLeft"
          :warning="finalSeconds"
        />
      </template>
    </CardStack>
    <div class="panel info">
      <p>{{ t('turn.timeLeft', { count: secondsLeft }) }}</p>
      <p class="muted small">{{ t('paused.hint') }}</p>
    </div>
    <div class="screen-actions">
      <BaseButton variant="primary" @click="store.resumeTurn()">
        {{ t('paused.continue') }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.info {
  text-align: center;
}
</style>
