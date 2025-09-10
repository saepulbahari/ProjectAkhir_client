<template>
  <div class="min-h-screen bg-gray-50">
    <LoadingOverlay v-if="loading" />

    <!-- Header -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p class="text-gray-600">Kelola sistem toko online</p>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-gray-700"
              >Selamat datang, {{ authStore.currentUser?.name }}</span
            >
            <button
              @click="logout"
              class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-blue-100 rounded-lg">
              <UsersIcon class="w-6 h-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Users</p>
              <p class="text-2xl font-bold text-gray-900">{{ stats.users }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-green-100 rounded-lg">
              <CubeIcon class="w-6 h-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Produk</p>
              <p class="text-2xl font-bold text-gray-900">
                {{ stats.products }}
              </p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-yellow-100 rounded-lg">
              <TagIcon class="w-6 h-6 text-yellow-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Kategori</p>
              <p class="text-2xl font-bold text-gray-900">
                {{ stats.categories }}
              </p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-purple-100 rounded-lg">
              <ShoppingBagIcon class="w-6 h-6 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Order</p>
              <p class="text-2xl font-bold text-gray-900">{{ stats.orders }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="bg-white rounded-lg shadow mb-6">
        <div class="border-b border-gray-200">
          <nav class="-mb-px flex">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                'w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors',
              ]"
            >
              <component :is="tab.icon" class="w-5 h-5 mx-auto mb-1" />
              {{ tab.name }}
            </button>
          </nav>
        </div>

        <!-- Tab Content -->
        <div class="p-6">
          <!-- Users Management -->
          <AdminUsers v-if="activeTab === 'users'" @refresh="refreshStats" />

          <!-- Categories Management -->
          <AdminCategories
            v-else-if="activeTab === 'categories'"
            @refresh="refreshStats"
          />

          <!-- Products Management -->
          <AdminProducts
            v-else-if="activeTab === 'products'"
            @refresh="refreshStats"
          />

          <!-- Orders Management -->
          <AdminOrders
            v-else-if="activeTab === 'orders'"
            @refresh="refreshStats"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useToast } from "vue-toastification";
import {
  UsersIcon,
  CubeIcon,
  TagIcon,
  ShoppingBagIcon,
} from "@heroicons/vue/24/outline";

import LoadingOverlay from "../components/LoadingOverlay.vue";
import AdminUsers from "../components/admin/AdminUsersSimple.vue";
import AdminCategories from "../components/admin/AdminCategoriesSimple.vue";
import AdminProducts from "../components/admin/AdminProductsSimple.vue";
import AdminOrders from "../components/admin/AdminOrdersSimple.vue";

const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();

const loading = ref(false);
const activeTab = ref("users");

const stats = ref({
  users: "0",
  products: "0",
  categories: "0",
  orders: "0",
});

const tabs = [
  { id: "users", name: "Users", icon: UsersIcon },
  { id: "categories", name: "Kategori", icon: TagIcon },
  { id: "products", name: "Produk", icon: CubeIcon },
  { id: "orders", name: "Orders", icon: ShoppingBagIcon },
];

async function loadStats() {
  loading.value = true;
  try {
    console.log("Loading admin dashboard stats...");
    // Simulate API delay for testing
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simple mock stats for now - can be replaced with real API later
    stats.value = {
      users: "10+",
      products: "20+",
      categories: "5+",
      orders: "15+",
    };
    console.log("Stats loaded successfully:", stats.value);
  } catch (error) {
    console.error("Error loading stats:", error);
    toast.error("Gagal memuat statistik");
  } finally {
    loading.value = false;
    console.log("Loading state set to false");
  }
}

function refreshStats() {
  loadStats();
}

async function logout() {
  try {
    await authStore.logout();
    router.push("/login");
  } catch (error) {
    console.error("Logout error:", error);
  }
}

onMounted(() => {
  loadStats();
});
</script>
