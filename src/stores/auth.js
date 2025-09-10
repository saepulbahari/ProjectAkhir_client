import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import axios from '../axios.js'

export const useAuthStore = defineStore('auth', () => {
  const toast = useToast()
  
  // State
  const user = ref(null)
  const loading = ref(false)
  const initialized = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => {
    // Demo admin access
    if (user.value?.email === 'admin@mail.com') {
      return true
    }
    // Temporary admin access for testing dashboard
    if (user.value?.email === 'superadmin@example.com') {
      return true
    }
    return user.value?.role === 'admin'
  })
  const isUser = computed(() => user.value?.role === 'user')
  const isLoggedIn = computed(() => isAuthenticated.value)
  const currentUser = computed(() => user.value)
  const userRole = computed(() => {
    // Demo admin role 
    if (user.value?.email === 'admin@mail.com') {
      return 'admin'
    }
    // Temporary admin role for testing
    if (user.value?.email === 'superadmin@example.com') {
      return 'admin'
    }
    return user.value?.role || 'user'
  })

  // Actions
  async function login(credentials) {
    console.log('=== LOGIN PROCESS START ===')
    loading.value = true
    
    try {
      console.log('Step 1: Getting CSRF cookie...')
      // CSRF cookie dulu (wajib di Sanctum)
      await axios.get("/sanctum/csrf-cookie")
      console.log('✅ CSRF cookie obtained')

      console.log('Step 2: Posting login credentials...')
      const response = await axios.post("/api/login", { 
        email: credentials.email, 
        password: credentials.password 
      })
      console.log('✅ Login request successful:', response.data)

      console.log('Step 3: Getting user data...')
      await getUser()
      
      if (user.value) {
        console.log('✅ Login successful, user:', user.value)
        toast.success('Login berhasil!')
        return { success: true, user: user.value }
      } else {
        // If we can't get user data but login was successful,
        // create a basic user object
        const basicUser = {
          email: credentials.email,
          name: credentials.email.split('@')[0], // Use email prefix as name
          role: credentials.email === 'admin@mail.com' ? 'admin' : 'user', // Set admin role for demo
          loginTime: new Date().toISOString()
        }
        user.value = basicUser
        localStorage.setItem('auth_user', JSON.stringify(basicUser))
        console.log('✅ Login successful with basic user data:', user.value)
        console.log('🔍 User role check:', {
          isAdmin: isAdmin.value,
          userRole: userRole.value,
          email: user.value.email
        })
        toast.success('Login berhasil!')
        return { success: true, user: user.value }
      }
    } catch (error) {
      console.log('❌ Login failed:', error)
      const message = error.response?.data?.message || error.message || 'Login gagal'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
      console.log('=== LOGIN PROCESS END ===')
    }
  }

  async function register(userData) {
    console.log('🔐 Auth Store: register called', { email: userData.email, name: userData.name });
    loading.value = true
    try {
      // CSRF cookie dulu
      await axios.get("/sanctum/csrf-cookie")
      console.log('✅ CSRF cookie obtained for registration');
      
      const response = await axios.post("/api/register", userData)
      console.log('📡 Registration response:', response.data);
      
      if (response.data.success || response.status === 201) {
        console.log('✅ Registration successful');
        return { success: true, message: 'Registrasi berhasil' }
      } else {
        console.error('❌ Registration failed - API response indicates failure');
        throw new Error('Registrasi gagal')
      }
    } catch (error) {
      console.error('❌ Registration error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      // Handle validation errors (422)
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors || {};
        console.log('📝 Validation errors:', validationErrors);
        return { 
          success: false, 
          error: validationErrors,
          message: error.response.data.message || 'Validation failed'
        };
      }
      
      const message = error.response?.data?.message || error.message || 'Registrasi gagal'
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function getUser() {
    try {
      console.log('Getting user data from /api/me...')
      console.log('Current cookies:', document.cookie)
      const res = await axios.get("/api/me")
      user.value = res.data.user || res.data // Handle both response formats
      console.log('✅ User data retrieved:', user.value)
      return user.value
    } catch (error) {
      console.log('❌ Failed to get user data from /api/me:', error.message)
      console.log('Response status:', error.response?.status)
      console.log('Response data:', error.response?.data)
      
      // If we have a successful login but can't get user data,
      // we'll create a basic user object from localStorage
      const savedUser = localStorage.getItem('auth_user')
      if (savedUser) {
        user.value = JSON.parse(savedUser)
        console.log('✅ User data retrieved from localStorage:', user.value)
        return user.value
      }
      
      // Don't show error toast for network errors in development
      if (error.isNetworkError) {
        console.log('Backend not available - this is expected in development without backend server')
      }
      
      user.value = null
      return null
    }
  }

  async function logout() {
    console.log('=== LOGOUT PROCESS START ===')
    loading.value = true
    
    try {
      await axios.post("/api/logout")
      user.value = null
      localStorage.removeItem('auth_user')
      console.log('✅ Logout successful')
      toast.success('Logout berhasil')
      return { success: true }
    } catch (error) {
      // Clear user even if logout request fails
      user.value = null
      localStorage.removeItem('auth_user')
      console.log('⚠️ Logout request failed but cleared user locally')
      const message = error.response?.data?.message || 'Logout berhasil'
      toast.success(message)
      return { success: true }
    } finally {
      loading.value = false
      console.log('=== LOGOUT PROCESS END ===')
    }
  }

  // Restore session saat reload
  async function initializeAuth() {
    if (initialized.value) {
      console.log('Auth already initialized, skipping...')
      return
    }

    console.log('=== AUTH INITIALIZATION START ===')
    loading.value = true
    
    try {
      // Cek session aktif dengan memanggil /api/me
      await getUser()
      
      if (user.value) {
        console.log('✅ Session restored successfully:', user.value)
      } else {
        console.log('ℹ️ No active session found')
      }
    } catch (error) {
      console.log('❌ Session restoration failed:', error.message)
      user.value = null
    } finally {
      loading.value = false
      initialized.value = true
      console.log('=== AUTH INITIALIZATION END ===')
    }
  }

  function clearAuth() {
    user.value = null
    initialized.value = false
  }

  // Force refresh auth state
  async function refreshAuth() {
    initialized.value = false
    await initializeAuth()
  }

  return {
    // State
    user,
    loading,
    initialized,
    
    // Getters
    isAuthenticated,
    isAdmin,
    isUser,
    isLoggedIn,
    currentUser,
    userRole,
    
    // Actions
    initializeAuth,
    login,
    register,
    logout,
    getUser,
    clearAuth,
    refreshAuth
  }
})
