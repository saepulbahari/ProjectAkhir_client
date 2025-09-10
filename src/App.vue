<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <!-- Loading screen while checking auth -->
    <div
      v-if="authStore.loading && !authStore.initialized"
      class="loading-screen"
    >
      <div class="spinner">
        <div class="loading loading-spinner loading-lg"></div>
        <p class="mt-4">Checking authentication...</p>
      </div>
    </div>

    <!-- Main app content -->
    <div v-else>
      <!-- Navigation Header -->
      <AppHeader v-if="showHeader" />

      <!-- Main Content -->
      <main class="flex-1">
        <router-view />
      </main>

      <!-- Footer -->
      <AppFooter v-if="showFooter" />
    </div>

    <!-- Loading Overlay -->
    <LoadingOverlay v-if="isLoading" />
  </div>
</template>

<script setup>
import { onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "./stores/auth.js";
import { useCartStore } from "./stores/cart.js";
import { useProductsStore } from "./stores/products.js";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import LoadingOverlay from "./components/LoadingOverlay.vue";

const route = useRoute();
const authStore = useAuthStore();
const cartStore = useCartStore();
const productsStore = useProductsStore();

// Show header and footer on all pages except login, register, and admin pages
const showHeader = computed(() => {
  const hiddenPages = ["Login", "Register"];
  const isAdminPage = route.path?.startsWith("/admin");
  return !hiddenPages.includes(route.name) && !isAdminPage;
});

const showFooter = computed(() => {
  const hiddenPages = ["Login", "Register"];
  const isAdminPage = route.path?.startsWith("/admin");
  return !hiddenPages.includes(route.name) && !isAdminPage;
});

const isLoading = computed(() => {
  return cartStore.loading || productsStore.loading;
});

// Make auth store available globally for API interceptors
onMounted(async () => {
  console.log("=== APP.VUE MOUNTED ===");

  // Restore session saat reload
  await authStore.initializeAuth();

  console.log("Auth store state after initialization:", {
    initialized: authStore.initialized,
    loading: authStore.loading,
    isAuthenticated: authStore.isAuthenticated,
    user: authStore.user,
  });

  window.__authStore = authStore;

  // Initialize other stores after auth is ready
  initializeStores();
});

async function initializeStores() {
  try {
    // Initialize cart if user is authenticated
    if (authStore.isAuthenticated) {
      await cartStore.init();
    }

    // Initialize products and categories
    await productsStore.init();
  } catch (error) {
    console.error("Failed to initialize stores:", error);
  }
}
</script>

<style scoped>
.loading-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.spinner {
  text-align: center;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.loading {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-lg {
  width: 60px;
  height: 60px;
}

.loading-spinner {
  border-color: #3498db;
}
</style>

<style>
/* Global styles */
#app {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  transform: translateX(-100%);
}

.slide-leave-to {
  transform: translateX(100%);
}
</style>
