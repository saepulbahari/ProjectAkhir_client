<template>
  <header class="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
    <div class="container mx-auto px-4 lg:px-6">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <div class="flex items-center">
          <router-link
            to="/"
            class="flex items-center space-x-2 text-2xl font-bold text-primary hover:text-primary-focus transition-colors"
          >
            <div
              class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center"
            >
              <span class="text-white font-bold text-lg">E</span>
            </div>
            <span class="hidden sm:block">E-Commerce</span>
          </router-link>
        </div>

        <!-- Right Navigation -->
        <div class="flex items-center space-x-4">
          <!-- Cart -->
          <router-link
            to="/cart"
            class="relative group flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-primary transition-all duration-200"
          >
            <ShoppingCartIcon class="h-5 w-5" />
            <span class="hidden sm:block text-sm font-medium">Keranjang</span>
            <span
              v-if="cartCount > 0"
              class="absolute -top-1 -right-1 bg-error text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold animate-pulse"
            >
              {{ cartCount > 99 ? "99+" : cartCount }}
            </span>
          </router-link>

          <!-- User Menu (Authenticated) -->
          <div v-if="isAuthenticated" class="relative">
            <button
              @click="showUserMenu = !showUserMenu"
              class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <!-- User Avatar -->
              <div
                class="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center shadow-sm"
              >
                <span class="text-white text-sm font-semibold">
                  {{ userInitials }}
                </span>
              </div>
              <!-- User Info (Desktop) -->
              <div class="hidden lg:block text-left">
                <p class="text-sm font-semibold text-gray-900 leading-tight">
                  {{ user?.name }}
                </p>
                <p class="text-xs text-gray-500 capitalize leading-tight">
                  {{ user?.role }}
                </p>
              </div>
              <!-- Chevron -->
              <ChevronDownIcon
                class="h-4 w-4 text-gray-400 transition-transform duration-200"
                :class="{ 'rotate-180': showUserMenu }"
              />
            </button>

            <!-- User Dropdown Menu -->
            <div
              v-if="showUserMenu"
              class="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 transform transition-all duration-200 origin-top-right"
            >
              <!-- User Info Header (Mobile) -->
              <div class="lg:hidden px-4 py-3 border-b border-gray-100">
                <p class="text-sm font-semibold text-gray-900">
                  {{ user?.name }}
                </p>
                <p class="text-xs text-gray-500 capitalize">{{ user?.role }}</p>
              </div>

              <!-- Menu Items -->
              <div class="py-1">
                <router-link
                  v-if="!isAdmin"
                  to="/dashboard"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  @click="showUserMenu = false"
                >
                  <svg
                    class="w-4 h-4 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                    ></path>
                  </svg>
                  Dashboard
                </router-link>

                <router-link
                  v-if="isAdmin"
                  to="/admin"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  @click="showUserMenu = false"
                >
                  <svg
                    class="w-4 h-4 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  Admin Dashboard
                </router-link>

                <router-link
                  to="/my-orders"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  @click="showUserMenu = false"
                >
                  <svg
                    class="w-4 h-4 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    ></path>
                  </svg>
                  Pesanan Saya
                </router-link>

                <router-link
                  to="/profile"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                  @click="showUserMenu = false"
                >
                  <svg
                    class="w-4 h-4 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    ></path>
                  </svg>
                  Profil
                </router-link>
              </div>

              <hr class="my-1 border-gray-100" />

              <button
                @click="handleLogout"
                class="flex items-center w-full px-4 py-2 text-sm text-error hover:bg-error hover:text-white transition-colors"
              >
                <svg
                  class="w-4 h-4 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  ></path>
                </svg>
                Logout
              </button>
            </div>
          </div>

          <!-- Guest Menu -->
          <div v-else class="flex items-center space-x-3">
            <router-link
              to="/login"
              class="text-primary hover:text-primary-focus font-medium transition-colors px-3 py-2 rounded-lg hover:bg-gray-50"
            >
              Masuk
            </router-link>
            <router-link
              to="/register"
              class="bg-primary hover:bg-primary-focus text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              Daftar
            </router-link>
          </div>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="showMobileMenu = !showMobileMenu"
          class="md:hidden p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <Bars3Icon v-if="!showMobileMenu" class="h-6 w-6" />
          <XMarkIcon v-else class="h-6 w-6" />
        </button>
      </div>

      <!-- Mobile Menu -->
      <div
        v-if="showMobileMenu"
        class="md:hidden border-t border-gray-100 bg-gray-50"
      >
        <div class="px-4 py-4 space-y-2">
          <!-- Mobile User Menu (Authenticated) -->
          <div v-if="isAuthenticated">
            <div
              class="flex items-center space-x-3 px-3 py-2 mb-3 bg-white rounded-lg"
            >
              <div
                class="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center"
              >
                <span class="text-white font-semibold">{{ userInitials }}</span>
              </div>
              <div>
                <p class="font-semibold text-gray-900">{{ user?.name }}</p>
                <p class="text-sm text-gray-500 capitalize">{{ user?.role }}</p>
              </div>
            </div>

            <router-link
              v-if="!isAdmin"
              to="/dashboard"
              class="block px-3 py-2 text-gray-700 hover:bg-white hover:text-primary rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Dashboard
            </router-link>

            <router-link
              v-if="isAdmin"
              to="/admin"
              class="block px-3 py-2 text-gray-700 hover:bg-white hover:text-primary rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Admin Dashboard
            </router-link>

            <router-link
              to="/my-orders"
              class="block px-3 py-2 text-gray-700 hover:bg-white hover:text-primary rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Pesanan Saya
            </router-link>

            <router-link
              to="/profile"
              class="block px-3 py-2 text-gray-700 hover:bg-white hover:text-primary rounded-lg transition-colors"
              @click="showMobileMenu = false"
            >
              Profil
            </router-link>

            <button
              @click="handleLogout"
              class="block w-full text-left px-3 py-2 text-error hover:bg-white rounded-lg transition-colors mt-2"
            >
              Logout
            </button>
          </div>

          <!-- Mobile Guest Menu -->
          <div v-else class="space-y-2">
            <router-link
              to="/login"
              class="block w-full text-center px-3 py-2 text-primary hover:bg-white rounded-lg font-medium transition-colors"
              @click="showMobileMenu = false"
            >
              Masuk
            </router-link>
            <router-link
              to="/register"
              class="block w-full text-center px-3 py-2 bg-primary text-white rounded-lg font-medium transition-colors"
              @click="showMobileMenu = false"
            >
              Daftar
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useCartStore } from "../stores/cart.js";
import {
  ShoppingCartIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
} from "@heroicons/vue/24/outline";

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

// Reactive data
const showUserMenu = ref(false);
const showMobileMenu = ref(false);

// Computed properties
const isAuthenticated = computed(() => authStore.isAuthenticated);
const isAdmin = computed(() => authStore.isAdmin);
const user = computed(() => authStore.user);
const cartCount = computed(() => cartStore.count);

const userInitials = computed(() => {
  if (!user.value?.name) return "U";
  return user.value.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
});

// Methods
const handleLogout = async () => {
  showUserMenu.value = false;
  showMobileMenu.value = false;

  const result = await authStore.logout();
  if (result.success) {
    router.push("/");
  }
};

// Click outside directive
const clickOutsideHandler = (event) => {
  const userMenu = event.target.closest(".relative");
  if (!userMenu) {
    showUserMenu.value = false;
  }
};

// Lifecycle
onMounted(() => {
  document.addEventListener("click", clickOutsideHandler);
});

onUnmounted(() => {
  document.removeEventListener("click", clickOutsideHandler);
});

// Watch for route changes to close mobile menu
watch(
  () => router.currentRoute.value,
  () => {
    showMobileMenu.value = false;
    showUserMenu.value = false;
  }
);
</script>

<script>
// Click outside directive
export default {
  directives: {
    "click-outside": {
      beforeMount(el, binding) {
        el.clickOutsideEvent = function (event) {
          if (!(el === event.target || el.contains(event.target))) {
            binding.value();
          }
        };
        document.addEventListener("click", el.clickOutsideEvent);
      },
      unmounted(el) {
        document.removeEventListener("click", el.clickOutsideEvent);
      },
    },
  },
};
</script>
