// App entry point: loads the font and the global styles, creates the Vue app, installs Pinia (the
// state store) and mounts it into index.html. The first tap also unlocks the sounds (iPhone).
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/patrick-hand' // self-hosted, so it works offline (TECHNICAL §2)
import App from './App.vue'
import { unlockAudioOnFirstTap } from './services/feedback.service'
import './styles/tokens.css'
import './styles/base.css'

unlockAudioOnFirstTap()

const app = createApp(App)

app.use(createPinia())

app.mount('#app')
