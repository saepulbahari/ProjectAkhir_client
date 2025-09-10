import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import App from './App.vue'
import router from './router'
import "./main.css"

const app = createApp(App)
const pinia = createPinia()

// Toast configuration
const toastOptions = {
  position: 'top-right',
  timeout: 5000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: 'button',
  icon: true,
  rtl: false
}

app.use(pinia)
app.use(router)
app.use(Toast, toastOptions)

// Initialize app with proper auth check
async function initializeApp() {
  console.log('=== APP INITIALIZATION START ===')
  try {
    // 1. Get CSRF cookie first
    console.log('Step 1: Getting CSRF cookie...')
    const ApiService = (await import('./lib/api')).default
    await ApiService.getCsrfCookie()
    console.log('✅ CSRF cookie obtained')

    // 2. Initialize auth store (check existing session)
    console.log('Step 2: Initializing auth store...')
    const { useAuthStore } = await import('./stores/auth')
    const authStore = useAuthStore()
    await authStore.initializeAuth()
    console.log('✅ Auth store initialized, user authenticated:', authStore.isAuthenticated)

    // 3. Mount app
    console.log('Step 3: Mounting Vue app...')
    app.mount('#app')

    console.log('✅ App initialized successfully')
    console.log('=== APP INITIALIZATION END ===')
  } catch (error) {
    console.error('❌ App initialization failed:', error)
    // Mount anyway, but user will need to login
    app.mount('#app')
  }
}

initializeApp()
