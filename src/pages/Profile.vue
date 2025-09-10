<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <h1 class="text-3xl font-bold text-gray-900">Profil Saya</h1>
          <button @click="$router.go(-1)" class="btn btn-outline btn-sm">
            ← Kembali
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <span class="loading loading-spinner loading-lg"></span>
      </div>

      <!-- Profile Content -->
      <div v-else class="space-y-6">
        <!-- Profile Info Card -->
        <div
          class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
        >
          <div class="bg-gradient-to-r from-primary to-secondary px-6 py-8">
            <div class="flex items-center space-x-6">
              <div
                class="w-24 h-24 bg-white rounded-full flex items-center justify-center"
              >
                <img
                  :src="user?.avatar || '/default-avatar.png'"
                  :alt="user?.name || 'User'"
                  class="w-20 h-20 rounded-full object-cover"
                  @error="handleImageError"
                />
              </div>
              <div class="text-white">
                <h2 class="text-2xl font-bold">
                  {{ user?.name || "Nama User" }}
                </h2>
                <p class="text-primary-content opacity-90">
                  {{ user?.email || "email@example.com" }}
                </p>
                <div class="mt-2">
                  <span class="badge badge-accent">
                    {{ user?.role === "admin" ? "Administrator" : "Customer" }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="font-semibold text-gray-900 mb-4">
                  Informasi Pribadi
                </h3>
                <div class="space-y-3">
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Nama Lengkap</label
                    >
                    <p class="text-gray-900">
                      {{ user?.name || "Belum diisi" }}
                    </p>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Email</label
                    >
                    <p class="text-gray-900">
                      {{ user?.email || "Belum diisi" }}
                    </p>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Nomor Telepon</label
                    >
                    <p class="text-gray-900">
                      {{ user?.phone || "Belum diisi" }}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 class="font-semibold text-gray-900 mb-4">Alamat</h3>
                <div class="space-y-3">
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Alamat</label
                    >
                    <p class="text-gray-900">
                      {{ user?.address || "Belum diisi" }}
                    </p>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Kota</label
                    >
                    <p class="text-gray-900">
                      {{ user?.city || "Belum diisi" }}
                    </p>
                  </div>
                  <div>
                    <label class="text-sm font-medium text-gray-500"
                      >Kode Pos</label
                    >
                    <p class="text-gray-900">
                      {{ user?.postal_code || "Belum diisi" }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-6 pt-6 border-t border-gray-200">
              <div class="flex space-x-4">
                <button class="btn btn-primary">Edit Profil</button>
                <button class="btn btn-outline">Ganti Password</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <router-link
            to="/my-orders"
            class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div class="flex items-center space-x-4">
              <div
                class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-primary"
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
              </div>
              <div>
                <h3 class="font-semibold text-gray-900">Pesanan Saya</h3>
                <p class="text-sm text-gray-500">Lihat riwayat pesanan</p>
              </div>
            </div>
          </router-link>

          <router-link
            to="/cart"
            class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div class="flex items-center space-x-4">
              <div
                class="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-secondary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m2.6 8L6 5H3"
                  ></path>
                </svg>
              </div>
              <div>
                <h3 class="font-semibold text-gray-900">Keranjang</h3>
                <p class="text-sm text-gray-500">Lihat keranjang belanja</p>
              </div>
            </div>
          </router-link>

          <div
            v-if="user?.role === 'admin'"
            @click="goToAdmin"
            class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div class="flex items-center space-x-4">
              <div
                class="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                </svg>
              </div>
              <div>
                <h3 class="font-semibold text-gray-900">Admin Panel</h3>
                <p class="text-sm text-gray-500">Kelola toko</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Account Settings -->
        <div
          class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
        >
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="font-semibold text-gray-900">Pengaturan Akun</h3>
          </div>
          <div class="px-6 py-6">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <div>
                  <h4 class="font-medium text-gray-900">Notifikasi Email</h4>
                  <p class="text-sm text-gray-500">
                    Terima email tentang pesanan dan promo
                  </p>
                </div>
                <input type="checkbox" class="toggle toggle-primary" checked />
              </div>

              <div class="flex justify-between items-center">
                <div>
                  <h4 class="font-medium text-gray-900">Newsletter</h4>
                  <p class="text-sm text-gray-500">
                    Dapatkan info produk terbaru
                  </p>
                </div>
                <input type="checkbox" class="toggle toggle-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const loading = ref(true);
const user = ref(null);

onMounted(async () => {
  loadUserProfile();
});

const loadUserProfile = async () => {
  try {
    loading.value = true;

    // Load user data from localStorage
    const storedUserData = localStorage.getItem("user_data");
    if (storedUserData) {
      user.value = JSON.parse(storedUserData);
    }
  } catch (error) {
    console.error("❌ Error loading user profile:", error);
  } finally {
    loading.value = false;
  }
};

const handleImageError = (event) => {
  event.target.src = "/default-avatar.png";
};

const goToAdmin = () => {
  router.push("/admin/dashboard");
};
</script>

<style scoped>
/* Add any additional styling here */
</style>
