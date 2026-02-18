import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { initializeKeycloak } from './lib/keycloak'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

initializeKeycloak((authenticated) => {
  console.log('Authenticated user?', authenticated)
  app.mount('#app')
})
