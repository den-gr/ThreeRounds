// App entry point: creates the Vue app, installs Pinia (the state store) and mounts it into index.html.
// Fonts and global styles are imported here from M5.
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)

app.use(createPinia())

app.mount('#app')
