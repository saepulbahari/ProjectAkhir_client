<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p class="text-gray-600 mt-2">
          Selamat datang kembali, {{ user?.name }}!
        </p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Cart Items -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-blue-100 rounded-lg">
              <ShoppingCartIcon class="h-8 w-8 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Keranjang</p>
              <p class="text-2xl font-bold text-gray-900">{{ cartCount }}</p>
            </div>
          </div>
          <div class="mt-4">
            <router-link
              to="/cart"
              class="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Lihat Keranjang →
            </router-link>
          </div>
        </div>

        <!-- Orders -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-green-100 rounded-lg">
              <ClipboardDocumentListIcon class="h-8 w-8 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Pesanan</p>
              <p class="text-2xl font-bold text-gray-900">{{ totalOrders }}</p>
            </div>
          </div>
          <div class="mt-4">
            <router-link
              to="/my-orders"
              class="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Lihat Pesanan →
            </router-link>
          </div>
        </div>

        <!-- Pending Orders -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-yellow-100 rounded-lg">
              <ClockIcon class="h-8 w-8 text-yellow-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Menunggu</p>
              <p class="text-2xl font-bold text-gray-900">
                {{ pendingOrders }}
              </p>
            </div>
          </div>
          <div class="mt-4">
            <span class="text-yellow-600 text-sm font-medium"
              >Sedang diproses</span
            >
          </div>
        </div>

        <!-- Total Spent -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="p-2 bg-purple-100 rounded-lg">
              <CurrencyDollarIcon class="h-8 w-8 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Belanja</p>
              <p class="text-2xl font-bold text-gray-900">
                Rp {{ formatPrice(totalSpent) }}
              </p>
            </div>
          </div>
          <div class="mt-4">
            <span class="text-purple-600 text-sm font-medium">Bulan ini</span>
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="bg-white rounded-lg shadow mb-8">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-semibold text-gray-900">Pesanan Terbaru</h2>
            <router-link
              to="/my-orders"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              Lihat Semua
            </router-link>
          </div>
        </div>

        <div class="p-6">
          <!-- Loading State -->
          <div v-if="ordersLoading" class="text-center py-8">
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"
            ></div>
            <p class="text-gray-600">Memuat pesanan...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="recentOrders.length === 0" class="text-center py-8">
            <ClipboardDocumentListIcon
              class="h-12 w-12 text-gray-300 mx-auto mb-4"
            />
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              Belum ada pesanan
            </h3>
            <p class="text-gray-600 mb-4">
              Mulai berbelanja untuk melihat pesanan Anda di sini
            </p>
            <router-link
              to="/"
              class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Mulai Belanja
            </router-link>
          </div>

          <!-- Orders List -->
          <div v-else class="space-y-4">
            <div
              v-for="order in recentOrders"
              :key="order.id"
              class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div class="flex justify-between items-start mb-3">
                <div>
                  <h4 class="font-semibold text-gray-900">#{{ order.id }}</h4>
                  <p class="text-sm text-gray-600">
                    {{ formatDate(order.created_at) }}
                  </p>
                </div>
                <span
                  :class="getOrderStatusClass(order.status)"
                  class="px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ getOrderStatusText(order.status) }}
                </span>
              </div>

              <div class="mb-3">
                <p class="text-sm text-gray-600">
                  {{ order.items?.length || 0 }} item(s)
                </p>
                <p class="text-lg font-bold text-blue-600">
                  Rp {{ formatPrice(order.total_amount) }}
                </p>
              </div>

              <div class="flex justify-between items-center">
                <button
                  @click="viewOrderDetail(order.id)"
                  class="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Lihat Detail
                </button>
                <button
                  v-if="order.status === 'pending'"
                  @click="cancelOrder(order.id)"
                  class="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  Batalkan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Update Profile -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="text-center">
            <UserCircleIcon class="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 class="text-lg font-semibold text-gray-900 mb-2">
              Profil Saya
            </h3>
            <p class="text-gray-600 mb-4">Kelola informasi pribadi Anda</p>
            <router-link
              to="/profile"
              class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Kelola Profil
            </router-link>
          </div>
        </div>

        <!-- Browse Products -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="text-center">
            <ShoppingBagIcon class="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 class="text-lg font-semibold text-gray-900 mb-2">
              Jelajahi Produk
            </h3>
            <p class="text-gray-600 mb-4">Temukan produk-produk menarik</p>
            <router-link
              to="/"
              class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Lihat Produk
            </router-link>
          </div>
        </div>

        <!-- Order History -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="text-center">
            <ArchiveBoxIcon class="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 class="text-lg font-semibold text-gray-900 mb-2">
              Riwayat Pesanan
            </h3>
            <p class="text-gray-600 mb-4">Lihat semua pesanan Anda</p>
            <router-link
              to="/my-orders"
              class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Lihat Riwayat
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useCartStore } from "../stores/cart.js";
import { useToast } from "vue-toastification";
import ApiService from "../lib/api.js";
import {
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserCircleIcon,
  ShoppingBagIcon,
  ArchiveBoxIcon,
} from "@heroicons/vue/24/outline";

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();
const toast = useToast();

// Reactive data
const recentOrders = ref([]);
const ordersLoading = ref(false);
const dashboardStats = ref({
  totalOrders: 0,
  pendingOrders: 0,
  totalSpent: 0,
});

// Computed properties
const user = computed(() => authStore.user);
const cartCount = computed(() => cartStore.count);
const totalOrders = computed(() => dashboardStats.value.totalOrders);
const pendingOrders = computed(() => dashboardStats.value.pendingOrders);
const totalSpent = computed(() => dashboardStats.value.totalSpent);

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getOrderStatusClass = (status) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "processing":
      return "bg-blue-100 text-blue-800";
    case "shipped":
      return "bg-purple-100 text-purple-800";
    case "delivered":
      return "bg-green-100 text-green-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getOrderStatusText = (status) => {
  switch (status) {
    case "pending":
      return "Menunggu";
    case "processing":
      return "Diproses";
    case "shipped":
      return "Dikirim";
    case "delivered":
      return "Selesai";
    case "cancelled":
      return "Dibatalkan";
    default:
      return status;
  }
};

const fetchRecentOrders = async () => {
  ordersLoading.value = true;
  try {
    const response = await ApiService.getUserOrders();

    if (response.success && response.data) {
      recentOrders.value = response.data.slice(0, 5); // Get only 5 recent orders

      // Calculate dashboard stats
      dashboardStats.value = {
        totalOrders: response.data.length,
        pendingOrders: response.data.filter(
          (order) => order.status === "pending"
        ).length,
        totalSpent: response.data
          .filter((order) => order.status !== "cancelled")
          .reduce((total, order) => total + (order.total_amount || 0), 0),
      };
    } else {
      recentOrders.value = [];
    }
  } catch (error) {
    console.error("Error fetching orders:", error);
    recentOrders.value = [];
  } finally {
    ordersLoading.value = false;
  }
};

const viewOrderDetail = (orderId) => {
  router.push(`/orders/${orderId}`);
};

const cancelOrder = async (orderId) => {
  if (!confirm("Apakah Anda yakin ingin membatalkan pesanan ini?")) {
    return;
  }

  try {
    // Call API to cancel order
    const response = await ApiService.updateOrderStatus(orderId, "cancelled");

    if (response.success) {
      toast.success("Pesanan berhasil dibatalkan");
      await fetchRecentOrders(); // Refresh orders
    } else {
      toast.error("Gagal membatalkan pesanan");
    }
  } catch (error) {
    console.error("Error cancelling order:", error);
    toast.error("Gagal membatalkan pesanan");
  }
};

// Lifecycle
onMounted(async () => {
  // Initialize cart if not already done
  if (!cartStore.initialized) {
    await cartStore.init();
  }

  // Fetch recent orders
  await fetchRecentOrders();
});
</script>
