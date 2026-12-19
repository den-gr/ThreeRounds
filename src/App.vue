<!--
  Root component. Until M3 it only shows the app name, to prove the build and deploy work.
  From M3 it shows the screen for the current app screen or game phase, plus overlays (TECHNICAL §5).
-->
<script setup lang="ts">
import { t } from '@/i18n'
</script>

<template>
  <h1>{{ t('app.name') }}</h1>
</template>
