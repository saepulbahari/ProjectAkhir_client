<template>
  <div class="min-h-screen bg-base-200 flex items-center justify-center px-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl">
      <div class="card-body">
        <h2 class="card-title justify-center text-2xl mb-6">
          Daftar Akun Baru
        </h2>

        <form @submit.prevent="handleRegister">
          <div class="form-control w-full">
            <label class="label">
              <span class="label-text font-medium">Nama Lengkap</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              placeholder="Masukkan nama lengkap"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.name }"
              required
            />
            <label v-if="errors.name" class="label">
              <span class="label-text-alt text-error">{{
                errors.name[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mt-4">
            <label class="label">
              <span class="label-text font-medium">Email</span>
            </label>
            <input
              v-model="form.email"
              type="email"
              placeholder="contoh@email.com"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.email }"
              required
            />
            <label v-if="errors.email" class="label">
              <span class="label-text-alt text-error">{{
                errors.email[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mt-4">
            <label class="label">
              <span class="label-text font-medium">Password</span>
              <span class="label-text-alt text-xs">Min. 8 karakter</span>
            </label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Minimal 8 karakter"
                class="input input-bordered w-full pr-12"
                :class="{ 'input-error': errors.password }"
                required
                minlength="8"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                <svg
                  v-if="!showPassword"
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  ></path>
                </svg>
                <svg
                  v-else
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                  ></path>
                </svg>
              </button>
            </div>
            <!-- Password Strength Indicator -->
            <div v-if="form.password" class="mt-2">
              <div class="text-xs text-gray-600 mb-1">Kekuatan password:</div>
              <div class="flex space-x-1">
                <div
                  class="h-1 w-full rounded-full"
                  :class="passwordStrength >= 1 ? 'bg-success' : 'bg-gray-300'"
                ></div>
                <div
                  class="h-1 w-full rounded-full"
                  :class="passwordStrength >= 2 ? 'bg-success' : 'bg-gray-300'"
                ></div>
                <div
                  class="h-1 w-full rounded-full"
                  :class="passwordStrength >= 3 ? 'bg-success' : 'bg-gray-300'"
                ></div>
              </div>
              <div class="text-xs mt-1" :class="passwordStrengthClass">
                {{ passwordStrengthText }}
              </div>
            </div>
            <label v-if="errors.password" class="label">
              <span class="label-text-alt text-error">{{
                errors.password[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mt-4">
            <label class="label">
              <span class="label-text font-medium">Konfirmasi Password</span>
            </label>
            <div class="relative">
              <input
                v-model="form.password_confirmation"
                :type="showPasswordConfirmation ? 'text' : 'password'"
                placeholder="Ulangi password yang sama"
                class="input input-bordered w-full pr-12"
                :class="{
                  'input-error': errors.password_confirmation || !passwordMatch,
                }"
                required
              />
              <button
                type="button"
                @click="showPasswordConfirmation = !showPasswordConfirmation"
                class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                <svg
                  v-if="!showPasswordConfirmation"
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  ></path>
                </svg>
                <svg
                  v-else
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                  ></path>
                </svg>
              </button>
            </div>
            <label v-if="errors.password_confirmation" class="label">
              <span class="label-text-alt text-error">{{
                errors.password_confirmation[0]
              }}</span>
            </label>
            <label
              v-else-if="form.password_confirmation && !passwordMatch"
              class="label"
            >
              <span class="label-text-alt text-error"
                >Password tidak cocok</span
              >
            </label>
          </div>

          <div class="form-control mt-6">
            <button
              type="submit"
              class="btn btn-primary w-full"
              :class="{ loading: authStore.loading }"
              :disabled="authStore.loading || !formValid"
            >
              <span
                v-if="!authStore.loading"
                class="flex items-center justify-center"
              >
                <svg
                  class="w-5 h-5 mr-2"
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
                Daftar Akun
              </span>
              <span v-else>Mendaftarkan...</span>
            </button>
          </div>

          <!-- Form Requirements Info -->
          <div class="mt-4 p-3 bg-base-200 rounded-lg">
            <div class="text-sm text-gray-600">
              <div class="font-medium mb-2">Persyaratan akun:</div>
              <div class="space-y-1">
                <div class="flex items-center">
                  <span
                    class="w-2 h-2 rounded-full mr-2"
                    :class="form.name.trim() ? 'bg-success' : 'bg-gray-300'"
                  ></span>
                  <span :class="form.name.trim() ? 'text-success' : ''"
                    >Nama lengkap</span
                  >
                </div>
                <div class="flex items-center">
                  <span
                    class="w-2 h-2 rounded-full mr-2"
                    :class="
                      form.email.includes('@') ? 'bg-success' : 'bg-gray-300'
                    "
                  ></span>
                  <span :class="form.email.includes('@') ? 'text-success' : ''"
                    >Email valid</span
                  >
                </div>
                <div class="flex items-center">
                  <span
                    class="w-2 h-2 rounded-full mr-2"
                    :class="
                      form.password.length >= 8 ? 'bg-success' : 'bg-gray-300'
                    "
                  ></span>
                  <span :class="form.password.length >= 8 ? 'text-success' : ''"
                    >Password minimal 8 karakter</span
                  >
                </div>
                <div class="flex items-center">
                  <span
                    class="w-2 h-2 rounded-full mr-2"
                    :class="passwordMatch ? 'bg-success' : 'bg-gray-300'"
                  ></span>
                  <span :class="passwordMatch ? 'text-success' : ''"
                    >Password cocok</span
                  >
                </div>
              </div>
            </div>
          </div>
        </form>

        <div class="divider">Atau</div>

        <div class="text-center">
          <p class="text-sm">
            Sudah punya akun?
            <router-link to="/login" class="link link-primary font-medium"
              >Login disini</router-link
            >
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useToast } from "vue-toastification";

const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();

// Form state
const form = ref({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
});

// UI state
const showPassword = ref(false);
const showPasswordConfirmation = ref(false);

// Error state
const errors = ref({});

// Computed properties
const passwordMatch = computed(() => {
  if (!form.value.password || !form.value.password_confirmation) return true;
  return form.value.password === form.value.password_confirmation;
});

const formValid = computed(() => {
  return (
    form.value.name.trim() &&
    form.value.email.trim() &&
    form.value.password.length >= 8 &&
    passwordMatch.value
  );
});

// Password strength calculator
const passwordStrength = computed(() => {
  const password = form.value.password;
  if (!password) return 0;

  let strength = 0;

  // Length check
  if (password.length >= 8) strength++;

  // Has numbers and letters
  if (/(?=.*[a-zA-Z])(?=.*[0-9])/.test(password)) strength++;

  // Has special characters or mixed case
  if (
    /(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password) ||
    /(?=.*[a-z])(?=.*[A-Z])/.test(password)
  )
    strength++;

  return strength;
});

const passwordStrengthText = computed(() => {
  switch (passwordStrength.value) {
    case 0:
      return "Terlalu lemah";
    case 1:
      return "Lemah";
    case 2:
      return "Sedang";
    case 3:
      return "Kuat";
    default:
      return "";
  }
});

const passwordStrengthClass = computed(() => {
  switch (passwordStrength.value) {
    case 0:
      return "text-error";
    case 1:
      return "text-warning";
    case 2:
      return "text-info";
    case 3:
      return "text-success";
    default:
      return "";
  }
});

// Register handler
const handleRegister = async () => {
  console.log("🔐 Register form submitted:", {
    name: form.value.name,
    email: form.value.email,
    passwordLength: form.value.password.length,
  });

  // Clear previous errors
  errors.value = {};

  // Client-side validation
  if (!form.value.name.trim()) {
    errors.value.name = ["Nama wajib diisi"];
    toast.error("Nama wajib diisi");
    return;
  }

  if (!form.value.email.trim()) {
    errors.value.email = ["Email wajib diisi"];
    toast.error("Email wajib diisi");
    return;
  }

  if (form.value.password.length < 8) {
    errors.value.password = ["Password minimal 8 karakter"];
    toast.error("Password minimal 8 karakter");
    return;
  }

  if (!passwordMatch.value) {
    errors.value.password_confirmation = ["Password tidak cocok"];
    toast.error("Password tidak cocok");
    return;
  }

  try {
    const result = await authStore.register(form.value);

    if (result.success) {
      console.log("✅ Registration successful");
      toast.success(
        "Registrasi berhasil! Silakan login dengan akun baru Anda."
      );

      // Reset form
      form.value = {
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
      };

      // Redirect to login page after short delay
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } else {
      console.error("❌ Registration failed:", result.error);

      // Handle validation errors from backend
      if (result.error && typeof result.error === "object") {
        errors.value = result.error;

        // Show the first error message
        const firstError = Object.values(result.error)[0];
        if (Array.isArray(firstError) && firstError.length > 0) {
          toast.error(firstError[0]);
        }
      } else {
        toast.error(result.error || "Registrasi gagal");
      }
    }
  } catch (error) {
    console.error("❌ Registration exception:", error);
    toast.error("Terjadi kesalahan saat mendaftar");
  }
};
</script>

<style scoped>
.card {
  backdrop-filter: blur(10px);
}

.form-control input:focus {
  border-color: hsl(var(--p));
  box-shadow: 0 0 0 2px hsl(var(--p) / 0.2);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading {
  pointer-events: none;
}

.label-text {
  font-weight: 500;
  color: hsl(var(--bc) / 0.8);
}

.input-error {
  border-color: hsl(var(--er));
  background-color: hsl(var(--er) / 0.1);
}

.text-error {
  color: hsl(var(--er));
  font-size: 0.875rem;
}

.link-primary:hover {
  text-decoration: underline;
}
</style>
