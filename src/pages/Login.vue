<template>
  <div
    class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
  >
    <div class="max-w-md w-full">
      <!-- Header -->
      <div class="text-center mb-8">
        <router-link
          to="/"
          class="text-3xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
        >
          E-Commerce
        </router-link>
        <h2 class="mt-6 text-3xl font-bold text-gray-900">
          Masuk ke akun Anda
        </h2>
      </div>

      <!-- Login Form -->
      <div class="bg-white rounded-lg shadow-md p-8">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Email Field -->
          <div>
            <label
              for="email"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              :disabled="loading"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
              placeholder="nama@email.com"
            />
            <p v-if="errors.email" class="mt-1 text-sm text-red-600">
              {{ errors.email }}
            </p>
          </div>

          <!-- Password Field -->
          <div>
            <label
              for="password"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <div class="relative">
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                :disabled="loading"
                class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                placeholder="Masukkan password"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
                :disabled="loading"
              >
                <svg
                  v-if="!showPassword"
                  class="h-5 w-5 text-gray-400 hover:text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <svg
                  v-else
                  class="h-5 w-5 text-gray-400 hover:text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                  />
                </svg>
              </button>
            </div>
            <p v-if="errors.password" class="mt-1 text-sm text-red-600">
              {{ errors.password }}
            </p>
          </div>

          <!-- Remember Me -->
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <input
                id="remember"
                v-model="form.remember"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="remember" class="ml-2 block text-sm text-gray-700">
                Ingat saya
              </label>
            </div>
            <a href="#" class="text-sm text-blue-600 hover:text-blue-700">
              Lupa password?
            </a>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span v-if="!loading">Masuk</span>
            <div v-else class="flex items-center justify-center">
              <div
                class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"
              ></div>
              Memproses...
            </div>
          </button>
        </form>

        <!-- Demo Accounts -->
        <div class="mt-6 pt-6 border-t border-gray-200">
          <p class="text-sm text-gray-600 text-center mb-4">Demo Akun:</p>
          <div class="space-y-2">
            <button
              @click="loginDemo('user')"
              :disabled="loading"
              class="w-full bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium hover:bg-green-200 transition-colors disabled:opacity-50"
            >
              Login sebagai User
            </button>
            <button
              @click="loginDemo('admin')"
              :disabled="loading"
              class="w-full bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-medium hover:bg-purple-200 transition-colors disabled:opacity-50"
            >
              Login sebagai Admin
            </button>
          </div>
        </div>
      </div>

      <!-- Additional Links -->
      <div class="mt-6 text-center">
        <p class="text-sm text-gray-600">
          Belum punya akun?
          <router-link
            to="/register"
            class="text-blue-600 hover:text-blue-700 font-medium"
          >
            Daftar sekarang
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth.js";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

// Reactive data
const form = ref({
  email: "",
  password: "",
  remember: false,
});

const errors = ref({});
const loading = ref(false);
const showPassword = ref(false);

// Methods
const handleLogin = async () => {
  // Reset errors
  errors.value = {};

  // Basic validation
  if (!form.value.email) {
    errors.value.email = "Email wajib diisi";
    return;
  }

  if (!form.value.password) {
    errors.value.password = "Password wajib diisi";
    return;
  }

  loading.value = true;

  try {
    const result = await authStore.login({
      email: form.value.email,
      password: form.value.password,
    });

    if (result.success) {
      // Redirect to intended page or dashboard
      const redirectTo =
        route.query.redirect || (authStore.isAdmin ? "/admin" : "/dashboard");
      router.push(redirectTo);
    } else {
      // Handle specific validation errors
      if (result.error && typeof result.error === "object") {
        errors.value = result.error;
      } else {
        errors.value.general = result.error || "Login gagal";
      }
    }
  } catch (error) {
    console.error("Login error:", error);
    errors.value.general = "Terjadi kesalahan sistem";
  } finally {
    loading.value = false;
  }
};

const loginDemo = async (type) => {
  const credentials = {
    user: {
      email: "user@mail.com",
      password: "user123",
    },
    admin: {
      email: "admin@mail.com",
      password: "admin123",
    },
  };

  form.value.email = credentials[type].email;
  form.value.password = credentials[type].password;

  await handleLogin();
};

// Lifecycle
onMounted(() => {
  // Clear any existing user data
  if (authStore.isAuthenticated) {
    // Redirect if already logged in
    const redirectTo = authStore.isAdmin ? "/admin" : "/dashboard";
    router.push(redirectTo);
  }
});
</script>
