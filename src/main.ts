// App entry point: loads the font and the global styles, creates the Vue app, installs Pinia (the
// state store) and mounts it into index.html. Taps also wake the sounds (phones need a tap first);
// on the very first start the language follows the phone's.
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/patrick-hand' // self-hosted, so it works offline (TECHNICAL §2)
import App from './App.vue'
import { keepAudioAwake } from './services/feedback.service'
import { phoneLanguages } from './services/language.service'
import { useSettingsStore } from './stores/settings.store'
import './styles/tokens.css'
import './styles/base.css'

keepAudioAwake()

const app = createApp(App)

app.use(createPinia())
useSettingsStore().followPhoneLanguage(phoneLanguages())

app.mount('#app')
